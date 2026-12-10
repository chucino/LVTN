var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { Course, CourseSchema } from '../courses/schemas/course.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { CouponCampaign, CouponCampaignSchema, } from './schemas/coupon-campaign.schema.js';
import { CouponCode, CouponCodeSchema } from './schemas/coupon-code.schema.js';
import { CouponRedemption, CouponRedemptionSchema, } from './schemas/coupon-redemption.schema.js';
import { CouponsService } from './coupons.service.js';
import { CouponsController } from './coupons.controller.js';
let CouponsModule = class CouponsModule {
};
CouponsModule = __decorate([
    Module({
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
], CouponsModule);
export { CouponsModule };
//# sourceMappingURL=coupons.module.js.map