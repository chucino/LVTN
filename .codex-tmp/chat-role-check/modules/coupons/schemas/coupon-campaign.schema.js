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
export var CampaignStatus;
(function (CampaignStatus) {
    CampaignStatus["DRAFT"] = "DRAFT";
    CampaignStatus["ACTIVE"] = "ACTIVE";
    CampaignStatus["PAUSED"] = "PAUSED";
    CampaignStatus["ENDED"] = "ENDED";
})(CampaignStatus || (CampaignStatus = {}));
export var DiscountType;
(function (DiscountType) {
    DiscountType["PERCENT"] = "PERCENT";
    DiscountType["FIXED"] = "FIXED";
})(DiscountType || (DiscountType = {}));
let CouponCampaign = class CouponCampaign {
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
    deletedAt;
    deletedBy;
    policyLocked;
    createdBy;
    updatedBy;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], CouponCampaign.prototype, "name", void 0);
__decorate([
    Prop({ default: '' }),
    __metadata("design:type", String)
], CouponCampaign.prototype, "description", void 0);
__decorate([
    Prop({ required: true, type: String, enum: Object.values(DiscountType) }),
    __metadata("design:type", String)
], CouponCampaign.prototype, "discountType", void 0);
__decorate([
    Prop({ required: true, min: 1 }),
    __metadata("design:type", Number)
], CouponCampaign.prototype, "discountValue", void 0);
__decorate([
    Prop({ type: Number, default: null, min: 1 }),
    __metadata("design:type", Object)
], CouponCampaign.prototype, "maxDiscountAmount", void 0);
__decorate([
    Prop({ default: 0, min: 0 }),
    __metadata("design:type", Number)
], CouponCampaign.prototype, "minOrderAmount", void 0);
__decorate([
    Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'Course', default: [] }),
    __metadata("design:type", Array)
], CouponCampaign.prototype, "applicableCourseIds", void 0);
__decorate([
    Prop({ default: true }),
    __metadata("design:type", Boolean)
], CouponCampaign.prototype, "allowOnSaleCourses", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", Date)
], CouponCampaign.prototype, "startsAt", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", Date)
], CouponCampaign.prototype, "endsAt", void 0);
__decorate([
    Prop({ default: 1, min: 1 }),
    __metadata("design:type", Number)
], CouponCampaign.prototype, "perUserLimit", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(CampaignStatus),
        default: CampaignStatus.DRAFT,
    }),
    __metadata("design:type", String)
], CouponCampaign.prototype, "status", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], CouponCampaign.prototype, "deletedAt", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', default: null }),
    __metadata("design:type", Object)
], CouponCampaign.prototype, "deletedBy", void 0);
__decorate([
    Prop({ default: false }),
    __metadata("design:type", Boolean)
], CouponCampaign.prototype, "policyLocked", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", Types.ObjectId)
], CouponCampaign.prototype, "createdBy", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", Types.ObjectId)
], CouponCampaign.prototype, "updatedBy", void 0);
CouponCampaign = __decorate([
    Schema({ timestamps: true, collection: 'coupon_campaigns' })
], CouponCampaign);
export { CouponCampaign };
export const CouponCampaignSchema = SchemaFactory.createForClass(CouponCampaign);
CouponCampaignSchema.index({ status: 1, startsAt: 1, endsAt: 1 });
//# sourceMappingURL=coupon-campaign.schema.js.map