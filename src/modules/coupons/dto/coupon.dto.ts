import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsIn,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  CampaignStatus,
  DiscountType,
} from '../schemas/coupon-campaign.schema.js';
import { CouponCodeStatus } from '../schemas/coupon-code.schema.js';

export class CreateCampaignDto {
  @IsString() @IsNotEmpty() @MaxLength(120) name!: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string;
  @IsEnum(DiscountType) discountType!: DiscountType;
  @IsInt() @Min(1) @Max(1000000000) discountValue!: number;
  @IsOptional() @IsInt() @Min(1) @Max(1000000000) maxDiscountAmount?:
    number | null;
  @IsOptional() @IsInt() @Min(0) @Max(1000000000) minOrderAmount?: number;
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(200)
  @IsMongoId({ each: true })
  applicableCourseIds?: string[];
  @IsOptional() @IsBoolean() allowOnSaleCourses?: boolean;
  @IsDateString() startsAt!: string;
  @IsDateString() endsAt!: string;
  @IsOptional() @IsInt() @Min(1) @Max(100) perUserLimit?: number;
  @IsOptional() @IsEnum(CampaignStatus) status?: CampaignStatus;
}
export class UpdateCampaignDto extends PartialType(CreateCampaignDto) {}
export class CampaignStatusDto {
  @IsEnum(CampaignStatus) status!: CampaignStatus;
}

export class CreateCouponCodeDto {
  @IsString() @Matches(/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/) code!: string;
  @IsInt() @Min(1) @Max(1000000) usageLimit!: number;
  @IsOptional() @IsMongoId() assignedUserId?: string;
  @IsOptional() @IsBoolean() isPublic?: boolean;
  @IsOptional() @IsDateString() startsAt?: string;
  @IsOptional() @IsDateString() endsAt?: string;
}
export class GenerateCouponCodesDto {
  @IsString() @Matches(/^[A-Za-z0-9][A-Za-z0-9_-]{1,15}$/) prefix!: string;
  @IsInt() @Min(1) @Max(100) quantity!: number;
  @IsOptional() @IsInt() @Min(1) @Max(1000000) usageLimit?: number;
}
export class CouponCodeStatusDto {
  @IsEnum(CouponCodeStatus) status!: CouponCodeStatus;
}
export class CouponPageQueryDto {
  @IsOptional() @IsIn(['active', 'deleted']) view: 'active' | 'deleted' =
    'active';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit: number =
    20;
  @IsOptional() @IsString() @MaxLength(120) keyword?: string;
}
