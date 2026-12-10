import { OrderStatus, PaymentMethod } from '../../../common/constants/order.enum.js';
export declare class CreateOrderDto {
    courseId: string;
    couponCode?: string;
}
export declare class ValidateCouponDto {
    courseId: string;
    couponCode?: string;
}
export declare class CancelOrderDto {
    reason?: string;
}
export declare class MyOrdersQueryDto {
    status?: OrderStatus;
}
export declare class MyOrderHistoryQueryDto extends MyOrdersQueryDto {
    view?: 'orders' | 'transactions';
    page?: number;
    limit?: number;
    keyword?: string;
    from?: string;
    to?: string;
    sort?: 'newest' | 'oldest' | 'amount_desc' | 'amount_asc';
    orderId?: string;
}
export declare class ManageOrdersQueryDto {
    keyword?: string;
    status?: OrderStatus;
    page?: number;
    limit?: number;
}
export declare class PayosWebhookPayloadDto {
    code?: string;
    desc?: string;
    success?: boolean;
    data: Record<string, unknown>;
    signature: string;
}
export declare class AvailableCouponItemDto {
    endsAt?: string;
    remainingUses?: number;
    perUserLimit?: number;
    code: string;
    title: string;
    discountType: 'PERCENT' | 'FIXED';
    discountValue: number;
    maxDiscountAmount: number | null;
    minOrderAmount: number;
}
export declare class CouponPreviewResponseDto {
    valid: boolean;
    couponCode: string | null;
    message: string;
    originalPrice: number;
    courseDiscountPrice: number | null;
    baseAmount: number;
    discountAmount: number;
    finalAmount: number;
    availableCoupons: AvailableCouponItemDto[];
}
export declare class OrderDetailResponseDto {
    paymentReviewReason: string | null;
    id: string;
    orderCode: string;
    payosOrderCode: number;
    studentId: string;
    studentName: string;
    studentEmail: string;
    courseId: string;
    courseTitle: string;
    courseThumbnail: string | null;
    instructorName: string;
    originalPrice: number;
    discountPrice: number | null;
    couponCode: string | null;
    discountAmount: number;
    finalAmount: number;
    status: OrderStatus;
    paymentMethod: PaymentMethod;
    paymentLinkId: string | null;
    checkoutUrl: string | null;
    qrCode: string | null;
    qrImageUrl: string | null;
    bankBin: string | null;
    bankName: string | null;
    accountNumber: string | null;
    accountName: string | null;
    transferDescription: string | null;
    transactionReference: string | null;
    simulationEnabled: boolean;
    expiresAt: string;
    paidAt: string | null;
    cancelledAt: string | null;
    cancelReason: string | null;
    createdAt: string;
}
export declare class PaymentTransactionItemDto {
    id: string;
    orderId: string;
    orderCode: string;
    courseId: string;
    courseTitle: string;
    amount: number;
    reference: string;
    provider: 'PAYOS' | 'SIMULATION' | 'MANUAL';
    transactionDateTime: string | null;
    createdAt: string;
}
export declare class MyOrdersResponseDto {
    orders: OrderDetailResponseDto[];
    transactions: PaymentTransactionItemDto[];
}
export declare class MyOrderHistoryResponseDto extends MyOrdersResponseDto {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    summary: {
        totalOrders: number;
        pendingOrders: number;
        completedOrders: number;
        cancelledOrders: number;
        totalPaid: number;
        totalTransactions: number;
    };
}
export declare class ManageOrdersStatsDto {
    totalOrders: number;
    completedOrders: number;
    pendingOrders: number;
    cancelledOrders: number;
    totalRevenue: number;
}
export declare class ManageOrdersResponseDto {
    items: OrderDetailResponseDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    stats: ManageOrdersStatsDto;
}
