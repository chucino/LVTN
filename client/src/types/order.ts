export type OrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';

export type PaymentMethod = 'PAYOS_VIETQR' | 'SIMULATION' | 'MANUAL';

export interface AvailableCouponItem {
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

export interface CouponPreviewResponse {
  valid: boolean;
  couponCode: string | null;
  message: string;
  originalPrice: number;
  courseDiscountPrice: number | null;
  baseAmount: number;
  discountAmount: number;
  finalAmount: number;
  availableCoupons: AvailableCouponItem[];
}

export interface OrderDetail {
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

export interface PaymentTransactionItem {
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

export interface MyOrdersResponse {
  orders: OrderDetail[];
  transactions: PaymentTransactionItem[];
}

export type OrderHistoryView = 'orders' | 'transactions';
export type OrderHistorySort =
  'newest' | 'oldest' | 'amount_desc' | 'amount_asc';
export interface MyOrderHistoryQuery {
  view?: OrderHistoryView;
  page?: number;
  limit?: number;
  keyword?: string;
  status?: OrderStatus;
  from?: string;
  to?: string;
  sort?: OrderHistorySort;
  orderId?: string;
}
export interface MyOrderHistoryResponse extends MyOrdersResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  summary: {
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    /** Cancelled and expired orders, consistent with the admin summary. */
    cancelledOrders: number;
    /** Sum of completed order values, consistent with the admin revenue definition. */
    totalPaid: number;
    totalTransactions: number;
  };
}

export interface ManageOrdersQuery {
  keyword?: string;
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

export interface ManageOrdersStats {
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
}

export interface ManageOrdersResponse {
  items: OrderDetail[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: ManageOrdersStats;
}
