var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { randomBytes } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Role } from '../../common/constants/roles.enum.js';
import { CourseType } from '../../common/constants/course.enum.js';
import { Course } from '../courses/schemas/course.schema.js';
import { User } from '../users/schemas/user.schema.js';
import { CouponCampaign, CampaignStatus, DiscountType, } from './schemas/coupon-campaign.schema.js';
import { CouponCode, CouponCodeStatus } from './schemas/coupon-code.schema.js';
import { CouponRedemption, RedemptionStatus, } from './schemas/coupon-redemption.schema.js';
function objectId(id) {
    if (!/^[a-f\d]{24}$/i.test(id))
        throw new NotFoundException('Không tìm thấy dữ liệu');
    return new Types.ObjectId(id);
}
function duplicate(error) {
    return error?.code === 11000;
}
function rejectNullPolicyFields(value) {
    if (Object.entries(value).some(([key, item]) => item === null && key !== 'maxDiscountAmount')) {
        throw new BadRequestException('Chỉ mức giảm tối đa được phép để trống; các trường khác phải có giá trị hợp lệ');
    }
}
export function firstFreeSlot(occupied, limit) {
    const used = new Set(occupied);
    for (let slot = 0; slot < limit; slot++)
        if (!used.has(slot))
            return slot;
    return -1;
}
let CouponsService = class CouponsService {
    campaigns;
    codes;
    redemptions;
    courses;
    users;
    constructor(campaigns, codes, redemptions, courses, users) {
        this.campaigns = campaigns;
        this.codes = codes;
        this.redemptions = redemptions;
        this.courses = courses;
        this.users = users;
    }
    async onModuleInit() {
        await Promise.all([
            this.redemptions.createIndexes(),
            this.codes.createIndexes(),
        ]);
    }
    async campaign(id) {
        const value = await this.campaigns.findById(objectId(id)).lean().exec();
        if (!value)
            throw new NotFoundException('Không tìm thấy chương trình khuyến mãi');
        return value;
    }
    async validatePolicy(data) {
        if (!data.name?.trim())
            throw new BadRequestException('Tên chương trình không được để trống');
        if (!Number.isFinite(Date.parse(data.startsAt)) ||
            !Number.isFinite(Date.parse(data.endsAt)))
            throw new BadRequestException('Thời gian hiệu lực không hợp lệ');
        if (new Date(data.endsAt) <= new Date(data.startsAt))
            throw new BadRequestException('Ngày kết thúc phải sau ngày bắt đầu');
        if (data.discountType === DiscountType.PERCENT && data.discountValue > 100)
            throw new BadRequestException('Phần trăm giảm phải từ 1 đến 100');
        const ids = data.applicableCourseIds ?? [];
        if (ids.length &&
            (await this.courses
                .countDocuments({
                _id: { $in: ids.map(objectId) },
                type: CourseType.PRO,
            })
                .exec()) !== ids.length) {
            throw new BadRequestException('Danh sách áp dụng phải gồm các khóa học Pro tồn tại');
        }
    }
    async createCampaign(dto, adminId) {
        rejectNullPolicyFields(dto);
        await this.validatePolicy(dto);
        const item = await this.campaigns.create({
            ...dto,
            name: dto.name.trim(),
            createdBy: objectId(adminId),
            updatedBy: objectId(adminId),
        });
        return this.serializeCampaign(item.toObject());
    }
    async updateCampaign(id, dto, adminId) {
        rejectNullPolicyFields(dto);
        dto = Object.fromEntries(Object.entries(dto).filter(([, value]) => value !== undefined));
        const current = await this.campaign(id);
        if (current.deletedAt)
            throw new ConflictException('Hãy khôi phục chương trình trước khi chỉnh sửa');
        if (current.policyLocked)
            throw new ConflictException('Chương trình đã phát hành mã. Hãy tạo chương trình mới để đổi chính sách; vẫn có thể đổi trạng thái.');
        const merged = {
            ...current,
            ...dto,
            startsAt: dto.startsAt ?? current.startsAt.toISOString(),
            endsAt: dto.endsAt ?? current.endsAt.toISOString(),
            applicableCourseIds: dto.applicableCourseIds ?? current.applicableCourseIds.map(String),
        };
        await this.validatePolicy(merged);
        const updated = await this.campaigns
            .findOneAndUpdate({ _id: current._id, policyLocked: false, deletedAt: null }, { $set: { ...dto, updatedBy: objectId(adminId) } }, { returnDocument: 'after', runValidators: true })
            .lean()
            .exec();
        if (!updated)
            throw new ConflictException('Chương trình vừa phát hành mã; không thể đổi chính sách');
        return this.serializeCampaign(updated);
    }
    async setCampaignStatus(id, status, adminId) {
        const item = await this.campaigns
            .findOneAndUpdate({ _id: objectId(id), deletedAt: null }, { $set: { status, updatedBy: objectId(adminId) } }, { returnDocument: 'after', runValidators: true })
            .lean()
            .exec();
        if (!item)
            throw new NotFoundException('Không tìm thấy chương trình');
        return this.serializeCampaign(item);
    }
    async listCampaigns(query) {
        const filter = {
            deletedAt: query.view === 'deleted' ? { $ne: null } : null,
            ...(query.keyword?.trim()
                ? {
                    name: {
                        $regex: query.keyword
                            .trim()
                            .replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                        $options: 'i',
                    },
                }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.campaigns
                .find(filter)
                .sort({ createdAt: -1 })
                .skip((query.page - 1) * query.limit)
                .limit(query.limit)
                .lean()
                .exec(),
            this.campaigns.countDocuments(filter).exec(),
        ]);
        return {
            items: items.map((item) => this.serializeCampaign(item)),
            total,
            page: query.page,
            totalPages: Math.max(1, Math.ceil(total / query.limit)),
        };
    }
    async deleteCampaign(id, adminId) {
        const current = await this.campaign(id);
        if (current.deletedAt)
            return this.serializeCampaign(current);
        const item = await this.campaigns
            .findOneAndUpdate({ _id: current._id, deletedAt: null }, {
            $set: {
                deletedAt: new Date(),
                deletedBy: objectId(adminId),
                updatedBy: objectId(adminId),
            },
        }, { returnDocument: 'after' })
            .lean()
            .exec();
        return this.serializeCampaign(item ?? (await this.campaign(id)));
    }
    async restoreCampaign(id, adminId) {
        const current = await this.campaign(id);
        if (!current.deletedAt)
            return this.serializeCampaign(current);
        const item = await this.campaigns
            .findOneAndUpdate({ _id: current._id, deletedAt: { $ne: null } }, {
            $set: {
                deletedAt: null,
                deletedBy: null,
                status: CampaignStatus.PAUSED,
                updatedBy: objectId(adminId),
            },
        }, { returnDocument: 'after' })
            .lean()
            .exec();
        return this.serializeCampaign(item ?? (await this.campaign(id)));
    }
    async deleteCode(id, adminId) {
        const current = await this.codes.findById(objectId(id)).lean().exec();
        if (!current)
            throw new NotFoundException('Không tìm thấy mã');
        if (current.deletedAt)
            return { ...current, id: String(current._id) };
        const item = await this.codes
            .findOneAndUpdate({ _id: current._id, deletedAt: null }, {
            $set: {
                deletedAt: new Date(),
                deletedBy: objectId(adminId),
                updatedBy: objectId(adminId),
            },
        }, { returnDocument: 'after' })
            .lean()
            .exec();
        return { ...(item ?? current), id: String(current._id) };
    }
    async restoreCode(id, adminId) {
        const current = await this.codes.findById(objectId(id)).lean().exec();
        if (!current)
            throw new NotFoundException('Không tìm thấy mã');
        if ((await this.campaign(String(current.campaignId))).deletedAt)
            throw new ConflictException('Hãy khôi phục chương trình cha trước khi khôi phục mã');
        if (!current.deletedAt)
            return { ...current, id: String(current._id) };
        const item = await this.codes
            .findOneAndUpdate({ _id: current._id, deletedAt: { $ne: null } }, {
            $set: {
                deletedAt: null,
                deletedBy: null,
                status: CouponCodeStatus.DISABLED,
                updatedBy: objectId(adminId),
            },
        }, { returnDocument: 'after' })
            .lean()
            .exec();
        return { ...(item ?? current), id: String(current._id) };
    }
    async detail(id) {
        const campaign = await this.campaign(id);
        const stats = await this.redemptions
            .aggregate([
            { $match: { campaignId: campaign._id } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    discount: { $sum: '$discountAmount' },
                },
            },
        ])
            .exec();
        const revenue = await this.redemptions
            .aggregate([
            { $match: { campaignId: campaign._id, status: RedemptionStatus.USED } },
            {
                $lookup: {
                    from: 'orders',
                    localField: 'orderId',
                    foreignField: '_id',
                    as: 'order',
                },
            },
            { $unwind: '$order' },
            { $match: { 'order.status': 'COMPLETED' } },
            { $group: { _id: null, total: { $sum: '$order.finalAmount' } } },
        ])
            .exec();
        return {
            ...this.serializeCampaign(campaign),
            stats: {
                used: stats.find((s) => s._id === 'USED')?.count ?? 0,
                reserved: stats.find((s) => s._id === 'RESERVED')?.count ?? 0,
                totalDiscount: stats.find((s) => s._id === 'USED')?.discount ?? 0,
                totalRevenue: revenue[0]?.total ?? 0,
            },
        };
    }
    serializeCampaign(item) {
        return {
            ...item,
            id: String(item._id),
            applicableCourseIds: item.applicableCourseIds.map(String),
        };
    }
    async lockPolicy(id) {
        const campaign = await this.campaigns
            .findOneAndUpdate({
            _id: objectId(id),
            deletedAt: null,
            status: { $ne: CampaignStatus.ENDED },
            endsAt: { $gt: new Date() },
        }, { $set: { policyLocked: true } }, { returnDocument: 'after' })
            .lean()
            .exec();
        if (!campaign)
            throw new BadRequestException('Chương trình đã kết thúc hoặc không tồn tại');
        return campaign;
    }
    validateCodeDates(campaign, dto) {
        const start = dto.startsAt ? new Date(dto.startsAt) : campaign.startsAt;
        const end = dto.endsAt ? new Date(dto.endsAt) : campaign.endsAt;
        if (start < campaign.startsAt || end > campaign.endsAt || end <= start)
            throw new BadRequestException('Thời hạn mã phải nằm trong thời hạn chương trình');
    }
    async createCode(id, dto, adminId) {
        const current = await this.campaign(id);
        if (current.deletedAt)
            throw new ConflictException('Không thể phát hành mã trong chương trình đã xóa');
        this.validateCodeDates(current, dto);
        if (dto.assignedUserId) {
            if (dto.isPublic)
                throw new BadRequestException('Mã gán riêng không được công khai');
            if (!(await this.users
                .exists({ _id: objectId(dto.assignedUserId), role: Role.STUDENT })
                .exec()))
                throw new BadRequestException('Học viên được gán không tồn tại');
        }
        if (dto.code.toUpperCase() === 'TEST2K')
            throw new BadRequestException('TEST2K được dành riêng cho kiểm thử');
        if (await this.codes.exists({ code: dto.code.toUpperCase() }).exec())
            throw new ConflictException('Mã giảm giá đã tồn tại');
        const campaign = await this.lockPolicy(id);
        this.validateCodeDates(campaign, dto);
        try {
            const code = await this.codes.create({
                ...dto,
                campaignId: campaign._id,
                createdBy: objectId(adminId),
                updatedBy: objectId(adminId),
            });
            return { ...code.toObject(), id: String(code._id) };
        }
        catch (error) {
            if (duplicate(error))
                throw new ConflictException('Mã giảm giá đã tồn tại');
            throw error;
        }
    }
    async generateCodes(id, dto, adminId) {
        const campaign = await this.lockPolicy(id);
        const items = Array.from({ length: dto.quantity }, () => ({
            campaignId: campaign._id,
            code: `${dto.prefix.toUpperCase()}-${randomBytes(6).toString('hex').toUpperCase()}`,
            usageLimit: dto.usageLimit ?? 1,
            isPublic: false,
            createdBy: objectId(adminId),
            updatedBy: objectId(adminId),
        }));
        const created = await this.codes.insertMany(items);
        return created.map((item) => ({
            ...item.toObject(),
            id: String(item._id),
        }));
    }
    async setCodeStatus(id, status, adminId) {
        const code = await this.codes
            .findOneAndUpdate({ _id: objectId(id), deletedAt: null }, { $set: { status, updatedBy: objectId(adminId) } }, { returnDocument: 'after', runValidators: true })
            .lean()
            .exec();
        if (!code)
            throw new NotFoundException('Không tìm thấy mã');
        return { ...code, id: String(code._id) };
    }
    async listCodes(id, query) {
        const filter = {
            campaignId: objectId(id),
            deletedAt: query.view === 'deleted' ? { $ne: null } : null,
        };
        const [codes, total] = await Promise.all([
            this.codes
                .find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip((query.page - 1) * query.limit)
                .limit(query.limit)
                .lean()
                .exec(),
            this.codes.countDocuments(filter).exec(),
        ]);
        const counts = await this.redemptions
            .aggregate([
            {
                $match: { couponId: { $in: codes.map((c) => c._id) }, active: true },
            },
            {
                $group: {
                    _id: { couponId: '$couponId', status: '$status' },
                    count: { $sum: 1 },
                },
            },
        ])
            .exec();
        return {
            items: codes.map((code) => {
                const used = counts.find((s) => String(s._id.couponId) === String(code._id) &&
                    s._id.status === 'USED')?.count ?? 0;
                const reserved = counts.find((s) => String(s._id.couponId) === String(code._id) &&
                    s._id.status === 'RESERVED')?.count ?? 0;
                return {
                    ...code,
                    id: String(code._id),
                    used,
                    reserved,
                    remaining: Math.max(0, code.usageLimit - used - reserved),
                };
            }),
            total,
            page: query.page,
            totalPages: Math.max(1, Math.ceil(total / query.limit)),
        };
    }
    async history(id, query) {
        const filter = { campaignId: objectId(id) };
        const [items, total] = await Promise.all([
            this.redemptions
                .find(filter)
                .sort({ createdAt: -1 })
                .skip((query.page - 1) * query.limit)
                .limit(query.limit)
                .populate('couponId', 'code')
                .populate('userId', 'fullName email')
                .populate('orderId', 'orderCode status finalAmount paymentReviewReason')
                .lean()
                .exec(),
            this.redemptions.countDocuments(filter).exec(),
        ]);
        return {
            items: items.map((item) => ({ ...item, id: String(item._id) })),
            total,
            page: query.page,
            totalPages: Math.max(1, Math.ceil(total / query.limit)),
        };
    }
    assertEligible(campaign, coupon, ctx) {
        if (campaign.deletedAt || coupon.deletedAt)
            throw new BadRequestException('Mã hoặc chương trình đã được xóa, không thể áp dụng cho đơn mới');
        const now = new Date();
        if (campaign.status !== CampaignStatus.ACTIVE ||
            coupon.status !== CouponCodeStatus.ACTIVE)
            throw new BadRequestException('Mã giảm giá đang tạm dừng hoặc chưa được kích hoạt');
        if (now < (coupon.startsAt ?? campaign.startsAt))
            throw new BadRequestException('Mã giảm giá chưa đến thời gian sử dụng');
        if (now >= (coupon.endsAt ?? campaign.endsAt))
            throw new BadRequestException('Mã giảm giá đã hết hạn');
        if (coupon.assignedUserId && String(coupon.assignedUserId) !== ctx.userId)
            throw new BadRequestException('Mã không được cấp cho tài khoản của bạn');
        if (campaign.applicableCourseIds.length &&
            !campaign.applicableCourseIds.some((id) => String(id) === ctx.courseId))
            throw new BadRequestException('Mã không áp dụng cho khóa học này');
        if (ctx.onSale && !campaign.allowOnSaleCourses)
            throw new BadRequestException('Mã không áp dụng cho khóa học đang ưu đãi');
        if (ctx.baseAmount < campaign.minOrderAmount)
            throw new BadRequestException(`Mã chỉ áp dụng cho đơn từ ${campaign.minOrderAmount.toLocaleString('vi-VN')}đ`);
    }
    activeFilter(ctx) {
        return {
            active: true,
            ...(ctx.excludeOrderId
                ? { orderId: { $ne: objectId(ctx.excludeOrderId) } }
                : {}),
        };
    }
    async quote(rawCode, ctx) {
        const coupon = await this.codes
            .findOne({ code: rawCode.trim().toUpperCase() })
            .lean()
            .exec();
        if (!coupon)
            throw new BadRequestException('Mã giảm giá không tồn tại');
        const campaign = await this.campaign(String(coupon.campaignId));
        this.assertEligible(campaign, coupon, ctx);
        const [used, userUsed] = await Promise.all([
            this.redemptions
                .countDocuments({ ...this.activeFilter(ctx), couponId: coupon._id })
                .exec(),
            this.redemptions
                .countDocuments({
                ...this.activeFilter(ctx),
                campaignId: campaign._id,
                userId: objectId(ctx.userId),
            })
                .exec(),
        ]);
        if (used >= coupon.usageLimit)
            throw new BadRequestException('Mã giảm giá đã hết lượt hoặc đang được giữ cho đơn chờ thanh toán');
        if (userUsed >= campaign.perUserLimit)
            throw new BadRequestException('Bạn đã đạt giới hạn sử dụng của chương trình');
        let discount = campaign.discountType === DiscountType.PERCENT
            ? Math.round((ctx.baseAmount * campaign.discountValue) / 100)
            : campaign.discountValue;
        if (campaign.maxDiscountAmount !== null)
            discount = Math.min(discount, campaign.maxDiscountAmount);
        const discountAmount = Math.max(0, Math.min(discount, ctx.baseAmount - 2000));
        if (!discountAmount)
            throw new BadRequestException('Giá trị đơn không đủ để áp dụng mã giảm giá');
        return {
            campaignId: campaign._id,
            couponId: coupon._id,
            code: coupon.code,
            discountAmount,
            campaign,
            coupon,
            snapshot: {
                campaignName: campaign.name,
                code: coupon.code,
                discountType: campaign.discountType,
                discountValue: campaign.discountValue,
                maxDiscountAmount: campaign.maxDiscountAmount,
                minOrderAmount: campaign.minOrderAmount,
            },
        };
    }
    async available(ctx) {
        const codes = await this.codes
            .find({
            deletedAt: null,
            status: CouponCodeStatus.ACTIVE,
            $or: [
                { isPublic: true, assignedUserId: null },
                { assignedUserId: objectId(ctx.userId) },
            ],
        })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean()
            .exec();
        const results = await Promise.all(codes.map(async (code) => {
            try {
                const quote = await this.quote(code.code, ctx);
                const count = await this.redemptions
                    .countDocuments({ couponId: code._id, active: true })
                    .exec();
                return {
                    code: code.code,
                    title: quote.campaign.name,
                    discountType: quote.campaign.discountType,
                    discountValue: quote.campaign.discountValue,
                    maxDiscountAmount: quote.campaign.maxDiscountAmount,
                    minOrderAmount: quote.campaign.minOrderAmount,
                    endsAt: (code.endsAt ?? quote.campaign.endsAt).toISOString(),
                    remainingUses: Math.max(0, code.usageLimit - count),
                    perUserLimit: quote.campaign.perUserLimit,
                };
            }
            catch (error) {
                if (error instanceof BadRequestException ||
                    error instanceof NotFoundException)
                    return null;
                throw error;
            }
        }));
        return results.filter((item) => item !== null);
    }
    async reserve(rawCode, ctx, orderId, expiresAt) {
        const existing = await this.redemptions
            .findOne({ orderId: objectId(orderId) })
            .lean()
            .exec();
        if (existing) {
            if (existing.status === RedemptionStatus.RELEASED)
                throw new ConflictException('Lượt giữ đã được trả');
            const quote = await this.quote(rawCode, {
                ...ctx,
                excludeOrderId: orderId,
            });
            if (String(existing.couponId) !== String(quote.couponId) ||
                String(existing.userId) !== ctx.userId)
                throw new ConflictException('Lượt giữ không thuộc mã hoặc học viên này');
            return quote;
        }
        for (let attempt = 0; attempt < 20; attempt++) {
            const quote = await this.quote(rawCode, ctx);
            const [couponSlots, userSlots] = await Promise.all([
                this.redemptions
                    .find({ couponId: quote.couponId, active: true })
                    .select('couponSlot')
                    .lean()
                    .exec(),
                this.redemptions
                    .find({
                    campaignId: quote.campaignId,
                    userId: objectId(ctx.userId),
                    active: true,
                })
                    .select('userSlot')
                    .lean()
                    .exec(),
            ]);
            const couponSlot = firstFreeSlot(couponSlots.map((s) => s.couponSlot), quote.coupon.usageLimit);
            const userSlot = firstFreeSlot(userSlots.map((s) => s.userSlot), quote.campaign.perUserLimit);
            if (couponSlot < 0 || userSlot < 0)
                throw new ConflictException('Mã vừa hết lượt hoặc bạn đã đạt giới hạn sử dụng');
            try {
                await this.redemptions.create({
                    campaignId: quote.campaignId,
                    couponId: quote.couponId,
                    userId: objectId(ctx.userId),
                    orderId: objectId(orderId),
                    discountAmount: quote.discountAmount,
                    couponSlot,
                    userSlot,
                    active: true,
                    status: RedemptionStatus.RESERVED,
                    reservedAt: new Date(),
                    reservationExpiresAt: expiresAt,
                });
            }
            catch (error) {
                if (!duplicate(error))
                    throw error;
                const existing = await this.redemptions
                    .findOne({ orderId: objectId(orderId) })
                    .lean()
                    .exec();
                if (existing) {
                    if (existing.status === RedemptionStatus.RELEASED ||
                        String(existing.couponId) !== String(quote.couponId))
                        throw new ConflictException('Lượt giữ của đơn hàng không còn hợp lệ');
                    return quote;
                }
                continue;
            }
            try {
                const campaign = await this.campaign(String(quote.campaignId));
                const coupon = await this.codes.findById(quote.couponId).lean().exec();
                if (!coupon)
                    throw new BadRequestException('Mã không còn tồn tại');
                this.assertEligible(campaign, coupon, ctx);
                return quote;
            }
            catch (error) {
                await this.release(orderId, 'Chính sách thay đổi trong khi giữ lượt');
                throw error;
            }
        }
        throw new ConflictException('Có nhiều người đang sử dụng mã. Vui lòng thử lại.');
    }
    async release(orderId, reason) {
        await this.redemptions
            .updateOne({ orderId: objectId(orderId), status: RedemptionStatus.RESERVED }, {
            $set: {
                status: RedemptionStatus.RELEASED,
                active: false,
                releasedAt: new Date(),
                releaseReason: reason,
            },
        })
            .exec();
    }
    async expiredReservations() {
        return this.redemptions
            .find({
            status: RedemptionStatus.RESERVED,
            reservationExpiresAt: { $lte: new Date() },
        })
            .sort({ reservationExpiresAt: 1 })
            .limit(100)
            .select('orderId')
            .lean()
            .exec();
    }
    async consume(orderId) {
        const item = await this.redemptions
            .findOneAndUpdate({
            orderId: objectId(orderId),
            status: RedemptionStatus.RESERVED,
            active: true,
        }, { $set: { status: RedemptionStatus.USED, usedAt: new Date() } }, { returnDocument: 'after' })
            .lean()
            .exec();
        return (!!item ||
            !!(await this.redemptions
                .exists({
                orderId: objectId(orderId),
                status: RedemptionStatus.USED,
                active: true,
            })
                .exec()));
    }
};
CouponsService = __decorate([
    Injectable(),
    __param(0, InjectModel(CouponCampaign.name)),
    __param(1, InjectModel(CouponCode.name)),
    __param(2, InjectModel(CouponRedemption.name)),
    __param(3, InjectModel(Course.name)),
    __param(4, InjectModel(User.name)),
    __metadata("design:paramtypes", [Model,
        Model,
        Model,
        Model,
        Model])
], CouponsService);
export { CouponsService };
//# sourceMappingURL=coupons.service.js.map