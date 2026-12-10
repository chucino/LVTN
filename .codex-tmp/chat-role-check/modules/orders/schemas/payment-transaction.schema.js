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
let PaymentTransaction = class PaymentTransaction {
    orderId;
    orderCode;
    payosOrderCode;
    studentId;
    courseId;
    amount;
    reference;
    provider;
    status;
    counterAccountBankId;
    counterAccountName;
    counterAccountNumber;
    transactionDateTime;
    rawPayload;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Order',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], PaymentTransaction.prototype, "orderId", void 0);
__decorate([
    Prop({ type: String, required: true, index: true }),
    __metadata("design:type", String)
], PaymentTransaction.prototype, "orderCode", void 0);
__decorate([
    Prop({ type: Number, required: true, index: true }),
    __metadata("design:type", Number)
], PaymentTransaction.prototype, "payosOrderCode", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], PaymentTransaction.prototype, "studentId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Course',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], PaymentTransaction.prototype, "courseId", void 0);
__decorate([
    Prop({ type: Number, required: true, min: 0 }),
    __metadata("design:type", Number)
], PaymentTransaction.prototype, "amount", void 0);
__decorate([
    Prop({
        type: String,
        required: true,
        unique: true,
        trim: true,
        index: true,
    }),
    __metadata("design:type", String)
], PaymentTransaction.prototype, "reference", void 0);
__decorate([
    Prop({
        type: String,
        enum: ['PAYOS', 'SIMULATION', 'MANUAL'],
        required: true,
    }),
    __metadata("design:type", String)
], PaymentTransaction.prototype, "provider", void 0);
__decorate([
    Prop({
        type: String,
        enum: ['SUCCESS', 'IGNORED', 'FAILED'],
        default: 'SUCCESS',
    }),
    __metadata("design:type", String)
], PaymentTransaction.prototype, "status", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], PaymentTransaction.prototype, "counterAccountBankId", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], PaymentTransaction.prototype, "counterAccountName", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], PaymentTransaction.prototype, "counterAccountNumber", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], PaymentTransaction.prototype, "transactionDateTime", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.Mixed, default: {} }),
    __metadata("design:type", Object)
], PaymentTransaction.prototype, "rawPayload", void 0);
PaymentTransaction = __decorate([
    Schema({
        timestamps: true,
        collection: 'payment_transactions',
    })
], PaymentTransaction);
export { PaymentTransaction };
export const PaymentTransactionSchema = SchemaFactory.createForClass(PaymentTransaction);
PaymentTransactionSchema.index({ studentId: 1, createdAt: -1 });
//# sourceMappingURL=payment-transaction.schema.js.map