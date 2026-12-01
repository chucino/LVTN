import type {
  OrderDetail,
  OrderStatus,
  PaymentMethod,
  PaymentTransactionItem,
} from '@/types/order';

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: 'Chờ thanh toán',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Quá hạn',
};
export function paymentMethodLabel(
  value: PaymentMethod | PaymentTransactionItem['provider'],
): string {
  if (value === 'PAYOS' || value === 'PAYOS_VIETQR') return 'VietQR · payOS';
  if (value === 'SIMULATION') return 'Mô phỏng (Demo)';
  return 'Xác nhận thủ công';
}
export function studentOrderAction(
  order: Pick<
    OrderDetail,
    'status' | 'courseId' | 'expiresAt' | 'paymentReviewReason'
  >,
  ownedCourseIds: readonly string[],
  now = Date.now(),
): 'learn' | 'pay' | 'check' | 'buy' {
  if (order.status === 'COMPLETED' || ownedCourseIds.includes(order.courseId))
    return 'learn';
  if (order.status === 'PENDING') {
    const expiry = Date.parse(order.expiresAt);
    return order.paymentReviewReason ||
      !Number.isFinite(expiry) ||
      expiry <= now
      ? 'check'
      : 'pay';
  }
  return 'buy';
}
export function formatOrderTime(value?: string | null): string {
  if (!value) return 'Chưa có';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
}
export function getOrderErrorMessage(cause: unknown): string {
  const status = (cause as { response?: { status?: number } } | null)?.response
    ?.status;
  if (status === 404) return 'Không tìm thấy đơn hàng này.';
  if (status === 403) return 'Bạn không có quyền xem dữ liệu này.';
  return 'Không thể tải đơn hàng và giao dịch. Vui lòng thử lại.';
}
/** Browser-local calendar dates become an inclusive start and exclusive next-day end. */
export function orderDateBounds(
  from: string,
  to: string,
): { from?: string; to?: string } {
  function parse(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
      throw new Error('Ngày lọc không hợp lệ.');
    const [year, month, day] = value.split('-').map(Number) as [
      number,
      number,
      number,
    ];
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    )
      throw new Error('Ngày lọc không hợp lệ.');
    return date;
  }
  if (from && to && from > to)
    throw new Error('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.');
  const end = to ? parse(to) : undefined;
  if (end) end.setDate(end.getDate() + 1);
  return {
    from: from ? parse(from).toISOString() : undefined,
    to: end?.toISOString(),
  };
}
