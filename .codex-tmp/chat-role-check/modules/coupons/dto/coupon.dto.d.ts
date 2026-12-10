import { CampaignStatus, DiscountType } from '../schemas/coupon-campaign.schema.js';
import { CouponCodeStatus } from '../schemas/coupon-code.schema.js';
export declare class CreateCampaignDto {
    name: string;
    description?: string;
    discountType: DiscountType;
    discountValue: number;
    maxDiscountAmount?: number | null;
    minOrderAmount?: number;
    applicableCourseIds?: string[];
    allowOnSaleCourses?: boolean;
    startsAt: string;
    endsAt: string;
    perUserLimit?: number;
    status?: CampaignStatus;
}
declare const UpdateCampaignDto_base: import("@nestjs/common").Type<Partial<CreateCampaignDto>>;
export declare class UpdateCampaignDto extends UpdateCampaignDto_base {
}
export declare class CampaignStatusDto {
    status: CampaignStatus;
}
export declare class CreateCouponCodeDto {
    code: string;
    usageLimit: number;
    assignedUserId?: string;
    isPublic?: boolean;
    startsAt?: string;
    endsAt?: string;
}
export declare class GenerateCouponCodesDto {
    prefix: string;
    quantity: number;
    usageLimit?: number;
}
export declare class CouponCodeStatusDto {
    status: CouponCodeStatus;
}
export declare class CouponPageQueryDto {
    view: 'active' | 'deleted';
    page: number;
    limit: number;
    keyword?: string;
}
export {};
