<script setup lang="ts">
import AppPagination from '@/components/ui/AppPagination.vue';
import { onMounted, ref } from 'vue';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-vue-next';
import { formatCoursePrice, getCourseErrorMessage } from '@/lib/course-format';
import { ordersApi } from '@/services/orders.api';
import type {
  ManageOrdersStats,
  OrderDetail,
  OrderStatus,
} from '@/types/order';

const orders = ref<OrderDetail[]>([]);
const stats = ref<ManageOrdersStats>({
  totalOrders: 0,
  completedOrders: 0,
  pendingOrders: 0,
  cancelledOrders: 0,
  totalRevenue: 0,
});
const loading = ref(true);
const error = ref<string | null>(null);
const actionSuccess = ref<string | null>(null);
const actionError = ref<string | null>(null);

const keyword = ref('');
const statusFilter = ref<'ALL' | OrderStatus>('ALL');
const page = ref(1);
const totalPages = ref(1);
const total = ref(0);
const processingOrderId = ref<string | null>(null);
let latestOrderRequest = 0;

function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Chưa có';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Chưa có';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusBadgeLabel(status: OrderStatus): string {
  switch (status) {
    case 'COMPLETED':
      return 'Hoàn tất';
    case 'PENDING':
      return 'Chờ thanh toán';
    case 'EXPIRED':
      return 'Quá hạn';
    case 'CANCELLED':
    default:
      return 'Đã hủy';
  }
}

async function fetchOrders(targetPage = page.value): Promise<void> {
  const requestId = ++latestOrderRequest;
  loading.value = true;
  error.value = null;
  page.value = targetPage;

  try {
    const res = await ordersApi.getManageOrders({
      keyword: keyword.value.trim() || undefined,
      status: statusFilter.value === 'ALL' ? undefined : statusFilter.value,
      page: targetPage,
      limit: 5,
    });
    if (requestId !== latestOrderRequest) return;
    const lastPage = Math.max(1, res.totalPages);
    if (targetPage > lastPage) {
      await fetchOrders(lastPage);
      return;
    }
    orders.value = res.items;
    stats.value = res.stats;
    total.value = res.total;
    totalPages.value = res.totalPages;
  } catch (err) {
    if (requestId === latestOrderRequest) error.value = getCourseErrorMessage(err);
  } finally {
    if (requestId === latestOrderRequest) loading.value = false;
  }
}

function handleSearch(): void {
  void fetchOrders(1);
}

function selectStatus(nextStatus: 'ALL' | OrderStatus): void {
  statusFilter.value = nextStatus;
  void fetchOrders(1);
}

async function handleSyncOrder(order: OrderDetail): Promise<void> {
  if (processingOrderId.value) return;
  processingOrderId.value = order.id;
  actionError.value = null;
  actionSuccess.value = null;

  try {
    const updated = await ordersApi.syncOrderPayment(order.id);
    if (updated.status === 'COMPLETED') {
      actionSuccess.value = `Đơn ${order.orderCode} đã được đồng bộ hoàn tất từ payOS và mở quyền học.`;
    } else {
      actionSuccess.value = `Đã đồng bộ đơn ${order.orderCode} từ payOS (trạng thái hiện tại: ${statusBadgeLabel(updated.status)}).`;
    }
    await fetchOrders(page.value);
  } catch (err) {
    actionError.value = getCourseErrorMessage(err);
  } finally {
    processingOrderId.value = null;
  }
}

async function handleManualConfirm(order: OrderDetail): Promise<void> {
  if (processingOrderId.value) return;
  processingOrderId.value = order.id;
  actionError.value = null;
  actionSuccess.value = null;

  try {
    const updated = await ordersApi.confirmOrderManually(order.id);
    if (updated.paymentReviewReason) actionError.value = updated.paymentReviewReason;
    else actionSuccess.value = `Đã xác nhận thanh toán thủ công cho đơn ${order.orderCode} và cấp quyền học khóa Pro.`;
    await fetchOrders(page.value);
  } catch (err) {
    actionError.value = getCourseErrorMessage(err);
  } finally {
    processingOrderId.value = null;
  }
}

onMounted(() => {
  void fetchOrders(1);
});
</script>

<template>
  <div data-ui class="space-y-[var(--space-stack)]">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-4 bg-surface p-[var(--space-panel)]">
      <div>
        <h1 class="text-2xl font-bold text-ink">
          Quản lý đơn hàng & Thanh toán
        </h1>
      </div>
      <button
        type="button"
        :disabled="loading"
        class="manage-button-secondary"
        @click="fetchOrders(page)"
      >
        <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': loading }" />
        <span>Làm mới dữ liệu</span>
      </button>
    </div>

    <!-- Thống kê tổng quan -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="bg-surface p-[var(--space-panel)]">
        <p class="text-xs font-medium text-muted">Tổng doanh thu thực nhận</p>
        <p class="mt-2 text-2xl font-extrabold tabular-nums text-[#f05123]">
          {{ formatCoursePrice(stats.totalRevenue) }}
        </p>
      </div>
      <div class="bg-surface p-[var(--space-panel)]">
        <p class="text-xs font-medium text-muted">Tổng số đơn hàng</p>
        <p class="mt-2 text-2xl font-extrabold tabular-nums text-ink">
          {{ stats.totalOrders }}
        </p>
      </div>
      <div class="bg-surface p-[var(--space-panel)]">
        <p class="text-xs font-medium text-muted">Đơn đã hoàn tất</p>
        <p class="mt-2 text-2xl font-extrabold tabular-nums text-teal">
          {{ stats.completedOrders }}
        </p>
      </div>
      <div class="bg-surface p-[var(--space-panel)]">
        <p class="text-xs font-medium text-muted" title="Gồm đơn đã hủy và đơn quá hạn">Đã hủy</p>
        <p class="mt-2 text-2xl font-extrabold tabular-nums text-ink">
          {{ stats.cancelledOrders }}
        </p>
      </div>
    </div>

    <!-- Thông báo -->
    <div v-if="actionSuccess" class="manage-alert-success" role="status">
      <CheckCircle2 class="h-5 w-5 shrink-0" />
      <span>{{ actionSuccess }}</span>
    </div>
    <div v-if="actionError || error" class="manage-alert-error" role="alert">
      <AlertCircle class="h-5 w-5 shrink-0" />
      <span>{{ actionError || error }}</span>
    </div>

    <!-- Thanh lọc & tìm kiếm -->
    <div class="flex flex-col justify-between gap-4 bg-surface p-[var(--space-panel)] lg:flex-row lg:items-center">
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="px-3.5 py-2 text-xs font-semibold transition-colors"
          :class="
            statusFilter === 'ALL'
              ? 'bg-brand text-white'
              : 'bg-ground text-ink hover:bg-surface-2'
          "
          @click="selectStatus('ALL')"
        >
          Tất cả ({{ stats.totalOrders }})
        </button>
        <button
          type="button"
          class="px-3.5 py-2 text-xs font-semibold transition-colors"
          :class="
            statusFilter === 'PENDING'
              ? 'bg-brand text-white'
              : 'bg-ground text-ink hover:bg-surface-2'
          "
          @click="selectStatus('PENDING')"
        >
          Chờ thanh toán ({{ stats.pendingOrders }})
        </button>
        <button
          type="button"
          class="px-3.5 py-2 text-xs font-semibold transition-colors"
          :class="
            statusFilter === 'COMPLETED'
              ? 'bg-brand text-white'
              : 'bg-ground text-ink hover:bg-surface-2'
          "
          @click="selectStatus('COMPLETED')"
        >
          Hoàn tất ({{ stats.completedOrders }})
        </button>
        <button
          type="button"
          class="px-3.5 py-2 text-xs font-semibold transition-colors"
          :class="
            statusFilter === 'CANCELLED'
              ? 'bg-brand text-white'
              : 'bg-ground text-ink hover:bg-surface-2'
          "
          @click="selectStatus('CANCELLED')"
        >
          Đã hủy ({{ stats.cancelledOrders }})
        </button>
      </div>

      <form class="flex gap-2 sm:w-96" @submit.prevent="handleSearch">
        <input
          v-model="keyword"
          type="text"
          placeholder="Tìm mã đơn, tên/email học viên, khóa học..."
          class="manage-input flex-1 text-xs"
        />
        <button type="submit" class="manage-button-secondary shrink-0 text-xs">
          <Search class="h-4 w-4" />
          <span>Tìm kiếm</span>
        </button>
      </form>
    </div>

    <!-- Bảng đơn hàng -->
    <div class="overflow-x-auto bg-surface">
      <div v-if="loading" class="p-[var(--space-panel-lg)] text-center text-sm text-muted">
        Đang tải danh sách đơn hàng...
      </div>

      <div
        v-else-if="orders.length === 0"
        class="flex flex-col items-center justify-center p-14 text-center"
      >
        <CreditCard class="h-8 w-8 text-muted" />
        <p class="mt-3 text-base font-semibold text-ink">
          Chưa có đơn hàng nào phù hợp
        </p>
        <p class="mt-1 text-xs text-muted">
          Các đơn đăng ký khóa học Pro của học viên sẽ xuất hiện tại đây.
        </p>
      </div>

      <table v-else class="manage-table w-full min-w-[1040px] border-collapse text-left text-sm">
        <thead>
          <tr class="bg-ground text-xs font-semibold text-muted">
            <th class="manage-cell-heading">Mã đơn</th>
            <th class="manage-cell-heading">Học viên</th>
            <th class="manage-cell-heading">Khóa học Pro</th>
            <th class="manage-cell-heading text-right">Số tiền</th>
            <th class="manage-cell-heading">Phương thức</th>
            <th class="manage-cell-heading">Trạng thái</th>
            <th class="manage-cell-heading">Thời gian</th>
            <th class="manage-cell-heading text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in orders"
            :key="item.id"
            class="transition-colors even:bg-ground/50 hover:bg-surface-2"
          >
            <td class="manage-cell align-top">
              <p class="font-bold tabular-nums text-brand-soft">
                {{ item.orderCode }}
              </p>
              <p class="mt-0.5 text-xs tabular-nums text-muted">
                payOS: {{ item.payosOrderCode }}
              </p>
            </td>

            <td class="manage-cell align-top">
              <p class="font-semibold text-ink">{{ item.studentName }}</p>
              <p class="mt-0.5 text-xs text-muted">{{ item.studentEmail }}</p>
            </td>

            <td class="manage-cell max-w-xs align-top">
              <p class="line-clamp-2 font-medium text-ink">
                {{ item.courseTitle }}
              </p>
              <p
                v-if="item.couponCode"
                class="mt-1 text-xs font-semibold text-teal"
              >
                Mã ưu đãi: {{ item.couponCode }} (-{{ formatCoursePrice(item.discountAmount) }})
              </p>
            </td>

            <td class="manage-cell whitespace-nowrap text-right align-top">
              <p class="font-extrabold tabular-nums text-[#f05123]">
                {{ formatCoursePrice(item.finalAmount) }}
              </p>
            </td>

            <td class="manage-cell align-top text-xs text-muted">
              <span v-if="item.paymentMethod === 'PAYOS_VIETQR'">VietQR payOS</span>
              <span v-else-if="item.paymentMethod === 'SIMULATION'">Mô phỏng (Demo)</span>
              <span v-else>Duyệt thủ công</span>
              <p
                v-if="item.transactionReference"
                class="mt-0.5 truncate max-w-[140px] tabular-nums text-ink"
                :title="item.transactionReference"
              >
                Ref: {{ item.transactionReference }}
              </p>
            </td>

            <td class="manage-cell align-top">
              <span
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 py-1 text-xs font-bold"
                :class="
                  item.status === 'COMPLETED'
                    ? 'bg-teal-tint text-teal'
                    : item.status === 'PENDING'
                      ? 'bg-amber-500/15 text-amber-400'
                      : 'bg-ground text-muted'
                "
              >
                <CheckCircle2 v-if="item.status === 'COMPLETED'" class="h-3.5 w-3.5" />
                <Clock v-else-if="item.status === 'PENDING'" class="h-3.5 w-3.5" />
                <XCircle v-else class="h-3.5 w-3.5" />
                <span>{{ statusBadgeLabel(item.status) }}</span>
              </span>
              <p v-if="item.paymentReviewReason" class="mt-2 max-w-64 text-xs text-brand-soft">{{ item.paymentReviewReason }}</p>
            </td>

            <td class="manage-cell align-top text-xs tabular-nums text-muted">
              <p>Tạo: {{ formatDateTime(item.createdAt) }}</p>
              <p v-if="item.paidAt" class="mt-0.5 text-teal">
                TT: {{ formatDateTime(item.paidAt) }}
              </p>
            </td>

            <td class="manage-cell text-right align-top">
              <div
                v-if="item.status === 'PENDING' || item.status === 'EXPIRED'"
                class="flex flex-nowrap justify-end gap-2"
              >
                <button
                  type="button"
                  :disabled="processingOrderId === item.id"
                  class="manage-button-secondary manage-button-compact text-xs"
                  title="Kiểm tra trạng thái thực tế trên cổng payOS"
                  @click="handleSyncOrder(item)"
                >
                  <RefreshCw class="h-3.5 w-3.5" />
                  <span>Đồng bộ</span>
                </button>
                <button
                  type="button"
                  :disabled="processingOrderId === item.id"
                  class="manage-button-primary manage-button-compact text-xs"
                  title="Xác nhận đã nhận tiền và mở khóa học Pro"
                  @click="handleManualConfirm(item)"
                >
                  <ShieldCheck class="h-3.5 w-3.5" />
                  <span>Xác nhận</span>
                </button>
              </div>
              <span v-else class="text-xs text-muted">Đã xử lý</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <AppPagination
      :page="page"
      :total-pages="totalPages"
      :busy="loading || !!error"
      label="Phân trang đơn hàng"
      @change="fetchOrders($event)"
    />
  </div>
</template>
