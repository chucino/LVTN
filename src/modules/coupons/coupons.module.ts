import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { Course, CourseSchema } from '../courses/schemas/course.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import {
  CouponCampaign,
  CouponCampaignSchema,
} from './schemas/coupon-campaign.schema.js';
import { CouponCode, CouponCodeSchema } from './schemas/coupon-code.schema.js';
import {
  CouponRedemption,
  CouponRedemptionSchema,
} from './schemas/coupon-redemption.schema.js';
import { CouponsService } from './coupons.service.js';
import { CouponsController } from './coupons.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CouponCampaign.name, schema: CouponCampaignSchema },
      { name: CouponCode.name, schema: CouponCodeSchema },
      { name: CouponRedemption.name, schema: CouponRedemptionSchema },
      { name: Course.name, schema: CourseSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [CouponsController],
  providers: [CouponsService, RolesGuard],
  exports: [CouponsService],
})
export class CouponsModule {}
