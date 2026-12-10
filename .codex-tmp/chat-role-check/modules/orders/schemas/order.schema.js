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
import { OrderStatus, PaymentMethod, } from '../../../common/constants/order.enum.js';
let Order = class Order {
    orderCode;
    payosOrderCode;
    studentId;
    courseId;
    originalPrice;
    discountPrice;
    couponCode;
    campaignId;
    couponId;
    couponSnapshot;
    paymentReviewReason;
    discountAmount;
    finalAmount;
    status;
    paymentMethod;
    paymentLinkId;
    checkoutUrl;
    qrCode;
    qrImageUrl;
    bankBin;
    bankName;
    accountNumber;
    accountName;
    transferDescription;
    transactionReference;
    expiresAt;
    paidAt;
    cancelledAt;
    cancelReason;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
        index: true,
    }),
    __metadata("design:type", String)
], Order.prototype, "orderCode", void 0);
__decorate([
    Prop({
        type: Number,
        required: true,
        unique: true,
        index: true,
    }),
    __metadata("design:type", Number)
], Order.prototype, "payosOrderCode", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Order.prototype, "studentId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Course',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Order.prototype, "courseId", void 0);
__decorate([
    Prop({ type: Number, required: true, min: 0 }),
    __metadata("design:type", Number)
], Order.prototype, "originalPrice", void 0);
__decorate([
    Prop({ type: Number, default: null, min: 0 }),
    __metadata("design:type", Object)
], Order.prototype, "discountPrice", void 0);
__decorate([
    Prop({ type: String, default: null, uppercase: true, trim: true }),
    __metadata("design:type", Object)
], Order.prototype, "couponCode", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'CouponCampaign',
        default: null,
    }),
    __metadata("design:type", Object)
], Order.prototype, "campaignId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'CouponCode',
        default: null,
    }),
    __metadata("design:type", Object)
], Order.prototype, "couponId", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.Mixed, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "couponSnapshot", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "paymentReviewReason", void 0);
__decorate([
    Prop({ type: Number, required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], Order.prototype, "discountAmount", void 0);
__decorate([
    Prop({ type: Number, required: true, min: 0 }),
    __metadata("design:type", Number)
], Order.prototype, "finalAmount", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(OrderStatus),
        default: OrderStatus.PENDING,
        index: true,
    }),
    __metadata("design:type", String)
], Order.prototype, "status", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(PaymentMethod),
        default: PaymentMethod.PAYOS_VIETQR,
    }),
    __metadata("design:type", String)
], Order.prototype, "paymentMethod", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "paymentLinkId", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "checkoutUrl", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "qrCode", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "qrImageUrl", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "bankBin", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "bankName", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "accountNumber", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "accountName", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "transferDescription", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "transactionReference", void 0);
__decorate([
    Prop({ type: Date, required: true, index: true }),
    __metadata("design:type", Date)
], Order.prototype, "expiresAt", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "paidAt", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "cancelledAt", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Order.prototype, "cancelReason", void 0);
Order = __decorate([
    Schema({
        timestamps: true,
        collection: 'orders',
    })
], Order);
export { Order };
export const OrderSchema = SchemaFactory.createForClass(Order);
OrderSchema.index({ studentId: 1, createdAt: -1 });
OrderSchema.index({ studentId: 1, courseId: 1, status: 1 });
OrderSchema.index({ status: 1, expiresAt: 1 });
//# sourceMappingURL=order.schema.js.map