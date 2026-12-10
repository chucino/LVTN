var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsNotEmpty, IsMongoId, IsObject, IsOptional, IsString, Max, MaxLength, Min, } from 'class-validator';
import { OrderStatus, PaymentMethod, } from '../../../common/constants/order.enum.js';
export class CreateOrderDto {
    courseId;
    couponCode;
}
__decorate([
    ApiProperty({
        example: '6650c1f6f2f4f6e4c8bfe125',
        description: 'Mongo ObjectId của khóa học PRO cần mua',
    }),
    IsString(),
    IsNotEmpty(),
    __metadata("design:type", String)
], CreateOrderDto.prototype, "courseId", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'NEXTCODE10',
        description: 'Mã giảm giá (tùy chọn)',
    }),
    IsOptional(),
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], CreateOrderDto.prototype, "couponCode", void 0);
export class ValidateCouponDto {
    courseId;
    couponCode;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    IsString(),
    IsNotEmpty(),
    __metadata("design:type", String)
], ValidateCouponDto.prototype, "courseId", void 0);
__decorate([
    ApiPropertyOptional({ example: 'NEXTCODE10' }),
    IsOptional(),
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], ValidateCouponDto.prototype, "couponCode", void 0);
export class CancelOrderDto {
    reason;
}
__decorate([
    ApiPropertyOptional({
        example: 'Đổi ý hoặc chọn mã giảm giá khác',
    }),
    IsOptional(),
    IsString(),
    MaxLength(250),
    __metadata("design:type", String)
], CancelOrderDto.prototype, "reason", void 0);
export class MyOrdersQueryDto {
    status;
}
__decorate([
    ApiPropertyOptional({ enum: OrderStatus }),
    IsOptional(),
    IsEnum(OrderStatus),
    __metadata("design:type", String)
], MyOrdersQueryDto.prototype, "status", void 0);
export class MyOrderHistoryQueryDto extends MyOrdersQueryDto {
    view;
    page;
    limit;
    keyword;
    from;
    to;
    sort;
    orderId;
}
__decorate([
    ApiPropertyOptional({ enum: ['orders', 'transactions'], default: 'orders' }),
    IsOptional(),
    IsEnum({ orders: 'orders', transactions: 'transactions' }),
    __metadata("design:type", String)
], MyOrderHistoryQueryDto.prototype, "view", void 0);
__decorate([
    ApiPropertyOptional({ default: 1 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], MyOrderHistoryQueryDto.prototype, "page", void 0);
__decorate([
    ApiPropertyOptional({ default: 5, maximum: 50 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(50),
    __metadata("design:type", Number)
], MyOrderHistoryQueryDto.prototype, "limit", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], MyOrderHistoryQueryDto.prototype, "keyword", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Thời điểm bắt đầu (bao gồm), ISO 8601' }),
    IsOptional(),
    IsDateString({ strict: true }),
    __metadata("design:type", String)
], MyOrderHistoryQueryDto.prototype, "from", void 0);
__decorate([
    ApiPropertyOptional({
        description: 'Thời điểm kết thúc (không bao gồm), ISO 8601',
    }),
    IsOptional(),
    IsDateString({ strict: true }),
    __metadata("design:type", String)
], MyOrderHistoryQueryDto.prototype, "to", void 0);
__decorate([
    ApiPropertyOptional({
        enum: ['newest', 'oldest', 'amount_desc', 'amount_asc'],
    }),
    IsOptional(),
    IsEnum({
        newest: 'newest',
        oldest: 'oldest',
        amount_desc: 'amount_desc',
        amount_asc: 'amount_asc',
    }),
    __metadata("design:type", String)
], MyOrderHistoryQueryDto.prototype, "sort", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Lọc giao dịch của một đơn hàng' }),
    IsOptional(),
    IsMongoId(),
    __metadata("design:type", String)
], MyOrderHistoryQueryDto.prototype, "orderId", void 0);
export class ManageOrdersQueryDto {
    keyword;
    status;
    page = 1;
    limit = 12;
}
__decorate([
    ApiPropertyOptional({
        description: 'Tìm theo mã đơn hàng, tên/email học viên hoặc tên khóa học',
    }),
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], ManageOrdersQueryDto.prototype, "keyword", void 0);
__decorate([
    ApiPropertyOptional({ enum: OrderStatus }),
    IsOptional(),
    IsEnum(OrderStatus),
    __metadata("design:type", String)
], ManageOrdersQueryDto.prototype, "status", void 0);
__decorate([
    ApiPropertyOptional({ default: 1 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], ManageOrdersQueryDto.prototype, "page", void 0);
__decorate([
    ApiPropertyOptional({ default: 12 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(100),
    __metadata("design:type", Number)
], ManageOrdersQueryDto.prototype, "limit", void 0);
export class PayosWebhookPayloadDto {
    code;
    desc;
    success;
    data;
    signature;
}
__decorate([
    ApiPropertyOptional({ example: '00' }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], PayosWebhookPayloadDto.prototype, "code", void 0);
__decorate([
    ApiPropertyOptional({ example: 'success' }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], PayosWebhookPayloadDto.prototype, "desc", void 0);
__decorate([
    ApiPropertyOptional({ example: true }),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], PayosWebhookPayloadDto.prototype, "success", void 0);
__decorate([
    ApiProperty({
        description: 'Dữ liệu giao dịch do payOS gửi về',
    }),
    IsObject(),
    __metadata("design:type", Object)
], PayosWebhookPayloadDto.prototype, "data", void 0);
__decorate([
    ApiProperty({
        description: 'Chữ ký HMAC-SHA256 của payOS',
    }),
    IsString(),
    IsNotEmpty(),
    __metadata("design:type", String)
], PayosWebhookPayloadDto.prototype, "signature", void 0);
export class AvailableCouponItemDto {
    endsAt;
    remainingUses;
    perUserLimit;
    code;
    title;
    discountType;
    discountValue;
    maxDiscountAmount;
    minOrderAmount;
}
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AvailableCouponItemDto.prototype, "endsAt", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Number)
], AvailableCouponItemDto.prototype, "remainingUses", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Number)
], AvailableCouponItemDto.prototype, "perUserLimit", void 0);
__decorate([
    ApiProperty({ example: 'NEXTCODE10' }),
    __metadata("design:type", String)
], AvailableCouponItemDto.prototype, "code", void 0);
__decorate([
    ApiProperty({ example: 'Giảm 10% học phí khóa học Pro (tối đa 100.000đ)' }),
    __metadata("design:type", String)
], AvailableCouponItemDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 'PERCENT' }),
    __metadata("design:type", String)
], AvailableCouponItemDto.prototype, "discountType", void 0);
__decorate([
    ApiProperty({ example: 10 }),
    __metadata("design:type", Number)
], AvailableCouponItemDto.prototype, "discountValue", void 0);
__decorate([
    ApiProperty({ example: 100000 }),
    __metadata("design:type", Object)
], AvailableCouponItemDto.prototype, "maxDiscountAmount", void 0);
__decorate([
    ApiProperty({ example: 100000 }),
    __metadata("design:type", Number)
], AvailableCouponItemDto.prototype, "minOrderAmount", void 0);
export class CouponPreviewResponseDto {
    valid;
    couponCode;
    message;
    originalPrice;
    courseDiscountPrice;
    baseAmount;
    discountAmount;
    finalAmount;
    availableCoupons;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], CouponPreviewResponseDto.prototype, "valid", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], CouponPreviewResponseDto.prototype, "couponCode", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], CouponPreviewResponseDto.prototype, "message", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], CouponPreviewResponseDto.prototype, "originalPrice", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], CouponPreviewResponseDto.prototype, "courseDiscountPrice", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], CouponPreviewResponseDto.prototype, "baseAmount", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], CouponPreviewResponseDto.prototype, "discountAmount", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], CouponPreviewResponseDto.prototype, "finalAmount", void 0);
__decorate([
    ApiProperty({ type: [AvailableCouponItemDto] }),
    __metadata("design:type", Array)
], CouponPreviewResponseDto.prototype, "availableCoupons", void 0);
export class OrderDetailResponseDto {
    paymentReviewReason;
    id;
    orderCode;
    payosOrderCode;
    studentId;
    studentName;
    studentEmail;
    courseId;
    courseTitle;
    courseThumbnail;
    instructorName;
    originalPrice;
    discountPrice;
    couponCode;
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
    simulationEnabled;
    expiresAt;
    paidAt;
    cancelledAt;
    cancelReason;
    createdAt;
}
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "paymentReviewReason", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'DH8K2M9' }),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "orderCode", void 0);
__decorate([
    ApiProperty({ example: 173165432199 }),
    __metadata("design:type", Number)
], OrderDetailResponseDto.prototype, "payosOrderCode", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "studentId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "studentName", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "studentEmail", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "courseTitle", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "courseThumbnail", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "instructorName", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], OrderDetailResponseDto.prototype, "originalPrice", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "discountPrice", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "couponCode", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], OrderDetailResponseDto.prototype, "discountAmount", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], OrderDetailResponseDto.prototype, "finalAmount", void 0);
__decorate([
    ApiProperty({ enum: OrderStatus }),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ enum: PaymentMethod }),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "paymentMethod", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "paymentLinkId", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "checkoutUrl", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "qrCode", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "qrImageUrl", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "bankBin", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "bankName", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "accountNumber", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "accountName", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "transferDescription", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "transactionReference", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], OrderDetailResponseDto.prototype, "simulationEnabled", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "expiresAt", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "paidAt", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "cancelledAt", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "cancelReason", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "createdAt", void 0);
export class PaymentTransactionItemDto {
    id;
    orderId;
    orderCode;
    courseId;
    courseTitle;
    amount;
    reference;
    provider;
    transactionDateTime;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PaymentTransactionItemDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PaymentTransactionItemDto.prototype, "orderId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PaymentTransactionItemDto.prototype, "orderCode", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PaymentTransactionItemDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PaymentTransactionItemDto.prototype, "courseTitle", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], PaymentTransactionItemDto.prototype, "amount", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PaymentTransactionItemDto.prototype, "reference", void 0);
__decorate([
    ApiProperty({ enum: ['PAYOS', 'SIMULATION', 'MANUAL'] }),
    __metadata("design:type", String)
], PaymentTransactionItemDto.prototype, "provider", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], PaymentTransactionItemDto.prototype, "transactionDateTime", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PaymentTransactionItemDto.prototype, "createdAt", void 0);
export class MyOrdersResponseDto {
    orders;
    transactions;
}
__decorate([
    ApiProperty({ type: [OrderDetailResponseDto] }),
    __metadata("design:type", Array)
], MyOrdersResponseDto.prototype, "orders", void 0);
__decorate([
    ApiProperty({ type: [PaymentTransactionItemDto] }),
    __metadata("design:type", Array)
], MyOrdersResponseDto.prototype, "transactions", void 0);
export class MyOrderHistoryResponseDto extends MyOrdersResponseDto {
    page;
    limit;
    total;
    totalPages;
    summary;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], MyOrderHistoryResponseDto.prototype, "page", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], MyOrderHistoryResponseDto.prototype, "limit", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], MyOrderHistoryResponseDto.prototype, "total", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], MyOrderHistoryResponseDto.prototype, "totalPages", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], MyOrderHistoryResponseDto.prototype, "summary", void 0);
export class ManageOrdersStatsDto {
    totalOrders;
    completedOrders;
    pendingOrders;
    cancelledOrders;
    totalRevenue;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersStatsDto.prototype, "totalOrders", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersStatsDto.prototype, "completedOrders", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersStatsDto.prototype, "pendingOrders", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersStatsDto.prototype, "cancelledOrders", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersStatsDto.prototype, "totalRevenue", void 0);
export class ManageOrdersResponseDto {
    items;
    total;
    page;
    limit;
    totalPages;
    stats;
}
__decorate([
    ApiProperty({ type: [OrderDetailResponseDto] }),
    __metadata("design:type", Array)
], ManageOrdersResponseDto.prototype, "items", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersResponseDto.prototype, "total", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersResponseDto.prototype, "page", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersResponseDto.prototype, "limit", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], ManageOrdersResponseDto.prototype, "totalPages", void 0);
__decorate([
    ApiProperty({ type: ManageOrdersStatsDto }),
    __metadata("design:type", ManageOrdersStatsDto)
], ManageOrdersResponseDto.prototype, "stats", void 0);
//# sourceMappingURL=order.dto.js.map