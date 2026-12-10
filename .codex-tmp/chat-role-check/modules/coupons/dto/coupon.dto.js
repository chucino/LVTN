var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsDateString, IsEnum, IsInt, IsIn, IsMongoId, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min, } from 'class-validator';
import { CampaignStatus, DiscountType, } from '../schemas/coupon-campaign.schema.js';
import { CouponCodeStatus } from '../schemas/coupon-code.schema.js';
export class CreateCampaignDto {
    name;
    description;
    discountType;
    discountValue;
    maxDiscountAmount;
    minOrderAmount;
    applicableCourseIds;
    allowOnSaleCourses;
    startsAt;
    endsAt;
    perUserLimit;
    status;
}
__decorate([
    IsString(),
    IsNotEmpty(),
    MaxLength(120),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "description", void 0);
__decorate([
    IsEnum(DiscountType),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "discountType", void 0);
__decorate([
    IsInt(),
    Min(1),
    Max(1000000000),
    __metadata("design:type", Number)
], CreateCampaignDto.prototype, "discountValue", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    Max(1000000000),
    __metadata("design:type", Object)
], CreateCampaignDto.prototype, "maxDiscountAmount", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    Max(1000000000),
    __metadata("design:type", Number)
], CreateCampaignDto.prototype, "minOrderAmount", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayUnique(),
    ArrayMaxSize(200),
    IsMongoId({ each: true }),
    __metadata("design:type", Array)
], CreateCampaignDto.prototype, "applicableCourseIds", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateCampaignDto.prototype, "allowOnSaleCourses", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "startsAt", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "endsAt", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    Max(100),
    __metadata("design:type", Number)
], CreateCampaignDto.prototype, "perUserLimit", void 0);
__decorate([
    IsOptional(),
    IsEnum(CampaignStatus),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "status", void 0);
export class UpdateCampaignDto extends PartialType(CreateCampaignDto) {
}
export class CampaignStatusDto {
    status;
}
__decorate([
    IsEnum(CampaignStatus),
    __metadata("design:type", String)
], CampaignStatusDto.prototype, "status", void 0);
export class CreateCouponCodeDto {
    code;
    usageLimit;
    assignedUserId;
    isPublic;
    startsAt;
    endsAt;
}
__decorate([
    IsString(),
    Matches(/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/),
    __metadata("design:type", String)
], CreateCouponCodeDto.prototype, "code", void 0);
__decorate([
    IsInt(),
    Min(1),
    Max(1000000),
    __metadata("design:type", Number)
], CreateCouponCodeDto.prototype, "usageLimit", void 0);
__decorate([
    IsOptional(),
    IsMongoId(),
    __metadata("design:type", String)
], CreateCouponCodeDto.prototype, "assignedUserId", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateCouponCodeDto.prototype, "isPublic", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateCouponCodeDto.prototype, "startsAt", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateCouponCodeDto.prototype, "endsAt", void 0);
export class GenerateCouponCodesDto {
    prefix;
    quantity;
    usageLimit;
}
__decorate([
    IsString(),
    Matches(/^[A-Za-z0-9][A-Za-z0-9_-]{1,15}$/),
    __metadata("design:type", String)
], GenerateCouponCodesDto.prototype, "prefix", void 0);
__decorate([
    IsInt(),
    Min(1),
    Max(100),
    __metadata("design:type", Number)
], GenerateCouponCodesDto.prototype, "quantity", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    Max(1000000),
    __metadata("design:type", Number)
], GenerateCouponCodesDto.prototype, "usageLimit", void 0);
export class CouponCodeStatusDto {
    status;
}
__decorate([
    IsEnum(CouponCodeStatus),
    __metadata("design:type", String)
], CouponCodeStatusDto.prototype, "status", void 0);
export class CouponPageQueryDto {
    view = 'active';
    page = 1;
    limit = 20;
    keyword;
}
__decorate([
    IsOptional(),
    IsIn(['active', 'deleted']),
    __metadata("design:type", String)
], CouponPageQueryDto.prototype, "view", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CouponPageQueryDto.prototype, "page", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(100),
    __metadata("design:type", Number)
], CouponPageQueryDto.prototype, "limit", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], CouponPageQueryDto.prototype, "keyword", void 0);
//# sourceMappingURL=coupon.dto.js.map