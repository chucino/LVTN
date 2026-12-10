var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
export var RedemptionStatus;
(function (RedemptionStatus) {
    RedemptionStatus["RESERVED"] = "RESERVED";
    RedemptionStatus["USED"] = "USED";
    RedemptionStatus["RELEASED"] = "RELEASED";
})(RedemptionStatus || (RedemptionStatus = {}));
let CouponRedemption = class CouponRedemption {
    campaignId;
    couponId;
    userId;
    orderId;
    discountAmount;
    status;
    active;
    couponSlot;
    userSlot;
    reservedAt;
    reservationExpiresAt;
    usedAt;
    releasedAt;
    releaseReason;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'CouponCampaign',
        required: true,
    }),
    __metadata("design:type", Types.ObjectId)
], CouponRedemption.prototype, "campaignId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'CouponCode',
        required: true,
    }),
    __metadata("design:type", Types.ObjectId)
], CouponRedemption.prototype, "couponId", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", Types.ObjectId)
], CouponRedemption.prototype, "userId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Order',
        required: true,
        unique: true,
    }),
    __metadata("design:type", Types.ObjectId)
], CouponRedemption.prototype, "orderId", void 0);
__decorate([
    Prop({ required: true, min: 0 }),
    __metadata("design:type", Number)
], CouponRedemption.prototype, "discountAmount", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(RedemptionStatus),
        default: RedemptionStatus.RESERVED,
    }),
    __metadata("design:type", String)
], CouponRedemption.prototype, "status", void 0);
__decorate([
    Prop({ default: true }),
    __metadata("design:type", Boolean)
], CouponRedemption.prototype, "active", void 0);
__decorate([
    Prop({ required: true, min: 0 }),
    __metadata("design:type", Number)
], CouponRedemption.prototype, "couponSlot", void 0);
__decorate([
    Prop({ required: true, min: 0 }),
    __metadata("design:type", Number)
], CouponRedemption.prototype, "userSlot", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", Date)
], CouponRedemption.prototype, "reservedAt", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", Date)
], CouponRedemption.prototype, "reservationExpiresAt", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], CouponRedemption.prototype, "usedAt", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], CouponRedemption.prototype, "releasedAt", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], CouponRedemption.prototype, "releaseReason", void 0);
CouponRedemption = __decorate([
    Schema({ timestamps: true, collection: 'coupon_redemptions' })
], CouponRedemption);
export { CouponRedemption };
export const CouponRedemptionSchema = SchemaFactory.createForClass(CouponRedemption);
CouponRedemptionSchema.index({ couponId: 1, couponSlot: 1 }, { unique: true, partialFilterExpression: { active: true } });
CouponRedemptionSchema.index({ campaignId: 1, userId: 1, userSlot: 1 }, { unique: true, partialFilterExpression: { active: true } });
CouponRedemptionSchema.index({ campaignId: 1, createdAt: -1 });
//# sourceMappingURL=coupon-redemption.schema.js.map