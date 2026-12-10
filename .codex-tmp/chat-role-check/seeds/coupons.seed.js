import mongoose from 'mongoose';
import { Role } from '../common/constants/roles.enum.js';
import { Course, CourseSchema, } from '../modules/courses/schemas/course.schema.js';
import { User, UserSchema } from '../modules/users/schemas/user.schema.js';
import { CouponsService } from '../modules/coupons/coupons.service.js';
import { CouponCampaign, CouponCampaignSchema, CampaignStatus, DiscountType, } from '../modules/coupons/schemas/coupon-campaign.schema.js';
import { CouponCode, CouponCodeSchema, } from '../modules/coupons/schemas/coupon-code.schema.js';
import { CouponRedemption, CouponRedemptionSchema, } from '../modules/coupons/schemas/coupon-redemption.schema.js';
async function main() {
    await mongoose.connect(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/nextcode_db');
    const campaigns = mongoose.model(CouponCampaign.name, CouponCampaignSchema);
    const codes = mongoose.model(CouponCode.name, CouponCodeSchema);
    const redemptions = mongoose.model(CouponRedemption.name, CouponRedemptionSchema);
    const users = mongoose.model(User.name, UserSchema);
    const courses = mongoose.model(Course.name, CourseSchema);
    const admin = await users.findOne({ role: Role.ADMIN }).select('_id').lean();
    if (!admin)
        throw new Error('Cần có tài khoản admin trước khi tạo dữ liệu mẫu mã giảm giá');
    const service = new CouponsService(campaigns, codes, redemptions, courses, users);
    await service.onModuleInit();
    const rules = [
        {
            code: 'NEXTCODE10',
            name: 'Ưu đãi NextCode 10%',
            discountType: DiscountType.PERCENT,
            discountValue: 10,
            maxDiscountAmount: 100000,
            minOrderAmount: 50000,
        },
        {
            code: 'SINHVIEN20',
            name: 'Ưu đãi học viên 20%',
            discountType: DiscountType.PERCENT,
            discountValue: 20,
            maxDiscountAmount: 200000,
            minOrderAmount: 100000,
        },
        {
            code: 'PRO50K',
            name: 'Ưu đãi khóa Pro 50.000đ',
            discountType: DiscountType.FIXED,
            discountValue: 50000,
            maxDiscountAmount: 50000,
            minOrderAmount: 200000,
        },
    ];
    for (const rule of rules) {
        if (await codes.exists({ code: rule.code })) {
            console.log(`${rule.code}: đã tồn tại, giữ nguyên`);
            continue;
        }
        const existing = await campaigns.findOne({ name: rule.name }).lean();
        const campaign = existing
            ? { id: String(existing._id) }
            : await service.createCampaign({
                name: rule.name,
                discountType: rule.discountType,
                discountValue: rule.discountValue,
                maxDiscountAmount: rule.maxDiscountAmount,
                minOrderAmount: rule.minOrderAmount,
                startsAt: new Date().toISOString(),
                endsAt: new Date(Date.now() + 30 * 86400000).toISOString(),
                perUserLimit: 1,
                status: CampaignStatus.DRAFT,
                description: 'Chuyển từ mã mặc định sang DB: 100 lượt/mã, hiệu lực 30 ngày kể từ khi tạo. Admin kiểm tra rồi kích hoạt.',
            }, String(admin._id));
        await service.createCode(campaign.id, { code: rule.code, usageLimit: 100, isPublic: true }, String(admin._id));
        console.log(`${rule.code}: bản nháp, 100 lượt, 30 ngày; cần admin kích hoạt`);
    }
}
main()
    .catch((error) => {
    console.error(error instanceof Error ? error.message : 'Không tạo được dữ liệu mẫu');
    process.exitCode = 1;
})
    .finally(() => mongoose.disconnect());
//# sourceMappingURL=coupons.seed.js.map