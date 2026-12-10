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
export var CouponCodeStatus;
(function (CouponCodeStatus) {
    CouponCodeStatus["ACTIVE"] = "ACTIVE";
    CouponCodeStatus["DISABLED"] = "DISABLED";
})(CouponCodeStatus || (CouponCodeStatus = {}));
let CouponCode = class CouponCode {
    campaignId;
    code;
    usageLimit;
    assignedUserId;
    isPublic;
    startsAt;
    endsAt;
    status;
    deletedAt;
    deletedBy;
    createdBy;
    updatedBy;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'CouponCampaign',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], CouponCode.prototype, "campaignId", void 0);
__decorate([
    Prop({ required: true, unique: true, uppercase: true, trim: true }),
    __metadata("design:type", String)
], CouponCode.prototype, "code", void 0);
__decorate([
    Prop({ required: true, min: 1 }),
    __metadata("design:type", Number)
], CouponCode.prototype, "usageLimit", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', default: null }),
    __metadata("design:type", Object)
], CouponCode.prototype, "assignedUserId", void 0);
__decorate([
    Prop({ default: false }),
    __metadata("design:type", Boolean)
], CouponCode.prototype, "isPublic", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], CouponCode.prototype, "startsAt", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], CouponCode.prototype, "endsAt", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(CouponCodeStatus),
        default: CouponCodeStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], CouponCode.prototype, "status", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], CouponCode.prototype, "deletedAt", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', default: null }),
    __metadata("design:type", Object)
], CouponCode.prototype, "deletedBy", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", Types.ObjectId)
], CouponCode.prototype, "createdBy", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", Types.ObjectId)
], CouponCode.prototype, "updatedBy", void 0);
CouponCode = __decorate([
    Schema({ timestamps: true, collection: 'coupon_codes' })
], CouponCode);
export { CouponCode };
export const CouponCodeSchema = SchemaFactory.createForClass(CouponCode);
//# sourceMappingURL=coupon-code.schema.js.map