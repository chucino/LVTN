import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Role } from '../../common/constants/roles.enum.js';
import { CourseType } from '../../common/constants/course.enum.js';
import { Course } from '../courses/schemas/course.schema.js';
import { User } from '../users/schemas/user.schema.js';
import {
  CouponCampaign,
  CampaignStatus,
  DiscountType,
} from './schemas/coupon-campaign.schema.js';
import { CouponCode, CouponCodeStatus } from './schemas/coupon-code.schema.js';
import {
  CouponRedemption,
  RedemptionStatus,
} from './schemas/coupon-redemption.schema.js';
import {
  CreateCampaignDto,
  UpdateCampaignDto,
  CreateCouponCodeDto,
  GenerateCouponCodesDto,
  CouponPageQueryDto,
} from './dto/coupon.dto.js';

type CampaignData = CouponCampaign & { _id: Types.ObjectId };
type CodeData = CouponCode & { _id: Types.ObjectId };
export interface CouponContext {
  courseId: string;
  userId: string;
  baseAmount: number;
  onSale: boolean;
  excludeOrderId?: string;
}
export interface CouponQuote {
  campaignId: Types.ObjectId;
  couponId: Types.ObjectId;
  code: string;
  discountAmount: number;
  campaign: CampaignData;
  coupon: CodeData;
  snapshot: {
    campaignName: string;
    code: string;
    discountType: DiscountType;
    discountValue: number;
    maxDiscountAmount: number | null;
    minOrderAmount: number;
  };
}
function objectId(id: string): Types.ObjectId {
  if (!/^[a-f\d]{24}$/i.test(id))
    throw new NotFoundException('Không tìm thấy dữ liệu');
  return new Types.ObjectId(id);
}
function duplicate(error: unknown): boolean {
  return (error as { code?: number })?.code === 11000;
}
function rejectNullPolicyFields(value: object) {
  if (
    Object.entries(value).some(
      ([key, item]) => item === null && key !== 'maxDiscountAmount',
    )
  ) {
    throw new BadRequestException(
      'Chỉ mức giảm tối đa được phép để trống; các trường khác phải có giá trị hợp lệ',
    );
  }
}
export function firstFreeSlot(occupied: number[], limit: number): number {
  const used = new Set(occupied);
  for (let slot = 0; slot < limit; slot++) if (!used.has(slot)) return slot;
  return -1;
}

@Injectable()
export class CouponsService implements OnModuleInit {
  constructor(
    @InjectModel(CouponCampaign.name)
    private readonly campaigns: Model<CouponCampaign>,
    @InjectModel(CouponCode.name) private readonly codes: Model<CouponCode>,
    @InjectModel(CouponRedemption.name)
    private readonly redemptions: Model<CouponRedemption>,
    @InjectModel(Course.name) private readonly courses: Model<Course>,
    @InjectModel(User.name) private readonly users: Model<User>,
  ) {}

  async onModuleInit() {
    // Never accept reservations before the uniqueness constraints exist.
    await Promise.all([
      this.redemptions.createIndexes(),
      this.codes.createIndexes(),
    ]);
  }

  private async campaign(id: string) {
    const value = await this.campaigns.findById(objectId(id)).lean().exec();
    if (!value)
      throw new NotFoundException('Không tìm thấy chương trình khuyến mãi');
    return value;
  }

  private async validatePolicy(data: CreateCampaignDto) {
    if (!data.name?.trim())
      throw new BadRequestException('Tên chương trình không được để trống');
    if (
      !Number.isFinite(Date.parse(data.startsAt)) ||
      !Number.isFinite(Date.parse(data.endsAt))
    )
      throw new BadRequestException('Thời gian hiệu lực không hợp lệ');
    if (new Date(data.endsAt) <= new Date(data.startsAt))
      throw new BadRequestException('Ngày kết thúc phải sau ngày bắt đầu');
    if (data.discountType === DiscountType.PERCENT && data.discountValue > 100)
      throw new BadRequestException('Phần trăm giảm phải từ 1 đến 100');
    const ids = data.applicableCourseIds ?? [];
    if (
      ids.length &&
      (await this.courses
        .countDocuments({
          _id: { $in: ids.map(objectId) },
          type: CourseType.PRO,
        })
        .exec()) !== ids.length
    ) {
      throw new BadRequestException(
        'Danh sách áp dụng phải gồm các khóa học Pro tồn tại',
      );
    }
  }

  async createCampaign(dto: CreateCampaignDto, adminId: string) {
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

  async updateCampaign(id: string, dto: UpdateCampaignDto, adminId: string) {
    rejectNullPolicyFields(dto);
    dto = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    const current = await this.campaign(id);
    if (current.deletedAt)
      throw new ConflictException(
        'Hãy khôi phục chương trình trước khi chỉnh sửa',
      );
    if (current.policyLocked)
      throw new ConflictException(
        'Chương trình đã phát hành mã. Hãy tạo chương trình mới để đổi chính sách; vẫn có thể đổi trạng thái.',
      );
    const merged = {
      ...current,
      ...dto,
      startsAt: dto.startsAt ?? current.startsAt.toISOString(),
      endsAt: dto.endsAt ?? current.endsAt.toISOString(),
      applicableCourseIds:
        dto.applicableCourseIds ?? current.applicableCourseIds.map(String),
    };
    await this.validatePolicy(merged);
    const updated = await this.campaigns
      .findOneAndUpdate(
        { _id: current._id, policyLocked: false, deletedAt: null },
        { $set: { ...dto, updatedBy: objectId(adminId) } },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec();
    if (!updated)
      throw new ConflictException(
        'Chương trình vừa phát hành mã; không thể đổi chính sách',
      );
    return this.serializeCampaign(updated);
  }

  async setCampaignStatus(id: string, status: CampaignStatus, adminId: string) {
    const item = await this.campaigns
      .findOneAndUpdate(
        { _id: objectId(id), deletedAt: null },
        { $set: { status, updatedBy: objectId(adminId) } },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec();
    if (!item) throw new NotFoundException('Không tìm thấy chương trình');
    return this.serializeCampaign(item);
  }

  async listCampaigns(query: CouponPageQueryDto) {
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

  async deleteCampaign(id: string, adminId: string) {
    const current = await this.campaign(id);
    if (current.deletedAt) return this.serializeCampaign(current);
    const item = await this.campaigns
      .findOneAndUpdate(
        { _id: current._id, deletedAt: null },
        {
          $set: {
            deletedAt: new Date(),
            deletedBy: objectId(adminId),
            updatedBy: objectId(adminId),
          },
        },
        { returnDocument: 'after' },
      )
      .lean()
      .exec();
    return this.serializeCampaign(item ?? (await this.campaign(id)));
  }

  async restoreCampaign(id: string, adminId: string) {
    const current = await this.campaign(id);
    if (!current.deletedAt) return this.serializeCampaign(current);
    const item = await this.campaigns
      .findOneAndUpdate(
        { _id: current._id, deletedAt: { $ne: null } },
        {
          $set: {
            deletedAt: null,
            deletedBy: null,
            status: CampaignStatus.PAUSED,
            updatedBy: objectId(adminId),
          },
        },
        { returnDocument: 'after' },
      )
      .lean()
      .exec();
    return this.serializeCampaign(item ?? (await this.campaign(id)));
  }

  async deleteCode(id: string, adminId: string) {
    const current = await this.codes.findById(objectId(id)).lean().exec();
    if (!current) throw new NotFoundException('Không tìm thấy mã');
    if (current.deletedAt) return { ...current, id: String(current._id) };
    const item = await this.codes
      .findOneAndUpdate(
        { _id: current._id, deletedAt: null },
        {
          $set: {
            deletedAt: new Date(),
            deletedBy: objectId(adminId),
            updatedBy: objectId(adminId),
          },
        },
        { returnDocument: 'after' },
      )
      .lean()
      .exec();
    return { ...(item ?? current), id: String(current._id) };
  }

  async restoreCode(id: string, adminId: string) {
    const current = await this.codes.findById(objectId(id)).lean().exec();
    if (!current) throw new NotFoundException('Không tìm thấy mã');
    if ((await this.campaign(String(current.campaignId))).deletedAt)
      throw new ConflictException(
        'Hãy khôi phục chương trình cha trước khi khôi phục mã',
      );
    if (!current.deletedAt) return { ...current, id: String(current._id) };
    const item = await this.codes
      .findOneAndUpdate(
        { _id: current._id, deletedAt: { $ne: null } },
        {
          $set: {
            deletedAt: null,
            deletedBy: null,
            status: CouponCodeStatus.DISABLED,
            updatedBy: objectId(adminId),
          },
        },
        { returnDocument: 'after' },
      )
      .lean()
      .exec();
    return { ...(item ?? current), id: String(current._id) };
  }

  async detail(id: string) {
    const campaign = await this.campaign(id);
    const stats = await this.redemptions
      .aggregate<{ _id: string; count: number; discount: number }>([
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
      .aggregate<{ total: number }>([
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

  private serializeCampaign(item: CampaignData) {
    return {
      ...item,
      id: String(item._id),
      applicableCourseIds: item.applicableCourseIds.map(String),
    };
  }

  private async lockPolicy(id: string) {
    const campaign = await this.campaigns
      .findOneAndUpdate(
        {
          _id: objectId(id),
          deletedAt: null,
          status: { $ne: CampaignStatus.ENDED },
          endsAt: { $gt: new Date() },
        },
        { $set: { policyLocked: true } },
        { returnDocument: 'after' },
      )
      .lean()
      .exec();
    if (!campaign)
      throw new BadRequestException(
        'Chương trình đã kết thúc hoặc không tồn tại',
      );
    return campaign;
  }

  private validateCodeDates(
    campaign: CouponCampaign,
    dto: CreateCouponCodeDto,
  ) {
    const start = dto.startsAt ? new Date(dto.startsAt) : campaign.startsAt;
    const end = dto.endsAt ? new Date(dto.endsAt) : campaign.endsAt;
    if (start < campaign.startsAt || end > campaign.endsAt || end <= start)
      throw new BadRequestException(
        'Thời hạn mã phải nằm trong thời hạn chương trình',
      );
  }

  async createCode(id: string, dto: CreateCouponCodeDto, adminId: string) {
    const current = await this.campaign(id);
    if (current.deletedAt)
      throw new ConflictException(
        'Không thể phát hành mã trong chương trình đã xóa',
      );
    this.validateCodeDates(current, dto);
    if (dto.assignedUserId) {
      if (dto.isPublic)
        throw new BadRequestException('Mã gán riêng không được công khai');
      if (
        !(await this.users
          .exists({ _id: objectId(dto.assignedUserId), role: Role.STUDENT })
          .exec())
      )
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
    } catch (error) {
      if (duplicate(error))
        throw new ConflictException('Mã giảm giá đã tồn tại');
      throw error;
    }
  }

  async generateCodes(
    id: string,
    dto: GenerateCouponCodesDto,
    adminId: string,
  ) {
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

  async setCodeStatus(id: string, status: CouponCodeStatus, adminId: string) {
    const code = await this.codes
      .findOneAndUpdate(
        { _id: objectId(id), deletedAt: null },
        { $set: { status, updatedBy: objectId(adminId) } },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec();
    if (!code) throw new NotFoundException('Không tìm thấy mã');
    return { ...code, id: String(code._id) };
  }

  async listCodes(id: string, query: CouponPageQueryDto) {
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
      .aggregate<{
        _id: { couponId: Types.ObjectId; status: string };
        count: number;
      }>([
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
        const used =
          counts.find(
            (s) =>
              String(s._id.couponId) === String(code._id) &&
              s._id.status === 'USED',
          )?.count ?? 0;
        const reserved =
          counts.find(
            (s) =>
              String(s._id.couponId) === String(code._id) &&
              s._id.status === 'RESERVED',
          )?.count ?? 0;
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

  async history(id: string, query: CouponPageQueryDto) {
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

  private assertEligible(
    campaign: CampaignData,
    coupon: CodeData,
    ctx: CouponContext,
  ) {
    if (campaign.deletedAt || coupon.deletedAt)
      throw new BadRequestException(
        'Mã hoặc chương trình đã được xóa, không thể áp dụng cho đơn mới',
      );
    const now = new Date();
    if (
      campaign.status !== CampaignStatus.ACTIVE ||
      coupon.status !== CouponCodeStatus.ACTIVE
    )
      throw new BadRequestException(
        'Mã giảm giá đang tạm dừng hoặc chưa được kích hoạt',
      );
    if (now < (coupon.startsAt ?? campaign.startsAt))
      throw new BadRequestException('Mã giảm giá chưa đến thời gian sử dụng');
    if (now >= (coupon.endsAt ?? campaign.endsAt))
      throw new BadRequestException('Mã giảm giá đã hết hạn');
    if (coupon.assignedUserId && String(coupon.assignedUserId) !== ctx.userId)
      throw new BadRequestException('Mã không được cấp cho tài khoản của bạn');
    if (
      campaign.applicableCourseIds.length &&
      !campaign.applicableCourseIds.some((id) => String(id) === ctx.courseId)
    )
      throw new BadRequestException('Mã không áp dụng cho khóa học này');
    if (ctx.onSale && !campaign.allowOnSaleCourses)
      throw new BadRequestException(
        'Mã không áp dụng cho khóa học đang ưu đãi',
      );
    if (ctx.baseAmount < campaign.minOrderAmount)
      throw new BadRequestException(
        `Mã chỉ áp dụng cho đơn từ ${campaign.minOrderAmount.toLocaleString('vi-VN')}đ`,
      );
  }

  private activeFilter(ctx: CouponContext) {
    return {
      active: true,
      ...(ctx.excludeOrderId
        ? { orderId: { $ne: objectId(ctx.excludeOrderId) } }
        : {}),
    };
  }

  async quote(rawCode: string, ctx: CouponContext): Promise<CouponQuote> {
    const coupon = await this.codes
      .findOne({ code: rawCode.trim().toUpperCase() })
      .lean()
      .exec();
    if (!coupon) throw new BadRequestException('Mã giảm giá không tồn tại');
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
      throw new BadRequestException(
        'Mã giảm giá đã hết lượt hoặc đang được giữ cho đơn chờ thanh toán',
      );
    if (userUsed >= campaign.perUserLimit)
      throw new BadRequestException(
        'Bạn đã đạt giới hạn sử dụng của chương trình',
      );
    let discount =
      campaign.discountType === DiscountType.PERCENT
        ? Math.round((ctx.baseAmount * campaign.discountValue) / 100)
        : campaign.discountValue;
    if (campaign.maxDiscountAmount !== null)
      discount = Math.min(discount, campaign.maxDiscountAmount);
    const discountAmount = Math.max(
      0,
      Math.min(discount, ctx.baseAmount - 2000),
    );
    if (!discountAmount)
      throw new BadRequestException(
        'Giá trị đơn không đủ để áp dụng mã giảm giá',
      );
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

  async available(ctx: CouponContext) {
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
    const results = await Promise.all(
      codes.map(async (code) => {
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
        } catch (error) {
          if (
            error instanceof BadRequestException ||
            error instanceof NotFoundException
          )
            return null;
          throw error;
        }
      }),
    );
    return results.filter((item) => item !== null);
  }

  async reserve(
    rawCode: string,
    ctx: CouponContext,
    orderId: string,
    expiresAt: Date,
  ) {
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
      if (
        String(existing.couponId) !== String(quote.couponId) ||
        String(existing.userId) !== ctx.userId
      )
        throw new ConflictException(
          'Lượt giữ không thuộc mã hoặc học viên này',
        );
      return quote;
    }
    // Caller owns a newly persisted order. orderId is unique, so retries cannot take a second slot.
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
      const couponSlot = firstFreeSlot(
        couponSlots.map((s) => s.couponSlot),
        quote.coupon.usageLimit,
      );
      const userSlot = firstFreeSlot(
        userSlots.map((s) => s.userSlot),
        quote.campaign.perUserLimit,
      );
      if (couponSlot < 0 || userSlot < 0)
        throw new ConflictException(
          'Mã vừa hết lượt hoặc bạn đã đạt giới hạn sử dụng',
        );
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
      } catch (error) {
        if (!duplicate(error)) throw error;
        const existing = await this.redemptions
          .findOne({ orderId: objectId(orderId) })
          .lean()
          .exec();
        if (existing) {
          if (
            existing.status === RedemptionStatus.RELEASED ||
            String(existing.couponId) !== String(quote.couponId)
          )
            throw new ConflictException(
              'Lượt giữ của đơn hàng không còn hợp lệ',
            );
          return quote;
        }
        continue;
      }
      // Recheck status after the insert in case an admin paused the program while allocating.
      try {
        const campaign = await this.campaign(String(quote.campaignId));
        const coupon = await this.codes.findById(quote.couponId).lean().exec();
        if (!coupon) throw new BadRequestException('Mã không còn tồn tại');
        this.assertEligible(campaign, coupon, ctx);
        return quote;
      } catch (error) {
        await this.release(orderId, 'Chính sách thay đổi trong khi giữ lượt');
        throw error;
      }
    }
    throw new ConflictException(
      'Có nhiều người đang sử dụng mã. Vui lòng thử lại.',
    );
  }

  async release(orderId: string, reason: string) {
    await this.redemptions
      .updateOne(
        { orderId: objectId(orderId), status: RedemptionStatus.RESERVED },
        {
          $set: {
            status: RedemptionStatus.RELEASED,
            active: false,
            releasedAt: new Date(),
            releaseReason: reason,
          },
        },
      )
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

  async consume(orderId: string): Promise<boolean> {
    // One document transition: duplicate webhooks and cancel/payment races cannot consume twice.
    const item = await this.redemptions
      .findOneAndUpdate(
        {
          orderId: objectId(orderId),
          status: RedemptionStatus.RESERVED,
          active: true,
        },
        { $set: { status: RedemptionStatus.USED, usedAt: new Date() } },
        { returnDocument: 'after' },
      )
      .lean()
      .exec();
    return (
      !!item ||
      !!(await this.redemptions
        .exists({
          orderId: objectId(orderId),
          status: RedemptionStatus.USED,
          active: true,
        })
        .exec())
    );
  }
}
