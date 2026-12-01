<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import { X } from 'lucide-vue-next';
import { formatCoursePrice } from '@/lib/course-format';
import { formatOrderTime, paymentMethodLabel } from '@/lib/student-orders';
import OrderStatusBadge from '@/components/order/OrderStatusBadge.vue';
import StudentOrderAction from '@/components/order/StudentOrderAction.vue';
import type { OrderDetail } from '@/types/order';

const props = defineProps<{
  open: boolean;
  order: OrderDetail | null;
  busy: boolean;
  error: string | null;
  ownedCourseIds: string[];
}>();
defineEmits<{ close: []; retry: []; transactions: [orderId: string] }>();
const dialog = ref<HTMLDialogElement | null>(null);
watch(
  () => props.open,
  async (open) => {
    await nextTick();
    if (open && !dialog.value?.open) dialog.value?.showModal();
    if (!open && dialog.value?.open) dialog.value.close();
  },
);
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="student-order-detail-title"
    class="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-dvh w-[min(100%,34rem)] max-w-none border-l border-surface-3 bg-surface p-0 text-ink backdrop:bg-black/40"
    @cancel.prevent="$emit('close')"
    @click.self="$emit('close')"
  >
    <div class="flex h-full flex-col">
      <header
        class="flex items-center justify-between border-b border-surface-3 p-5"
      >
        <h2 id="student-order-detail-title" class="text-lg font-bold">
          Chi tiết đơn hàng
        </h2>
        <button
          type="button"
          class="manage-icon-button"
          aria-label="Đóng chi tiết đơn hàng"
          @click="$emit('close')"
        >
          <X class="h-4 w-4" />
        </button>
      </header>
      <div class="min-h-0 flex-1 overflow-y-auto p-5" :aria-busy="busy">
        <div
          v-if="busy"
          class="space-y-4"
          aria-label="Đang tải chi tiết đơn hàng"
        >
          <div v-for="i in 4" :key="i" class="nc-skeleton h-16 bg-ground" />
        </div>
        <div v-else-if="error" role="alert" class="manage-alert-error flex-col">
          <p>{{ error }}</p>
          <button
            type="button"
            class="manage-button-secondary"
            @click="$emit('retry')"
          >
            Thử lại
          </button>
        </div>
        <div v-else-if="order" class="space-y-6">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-sm font-semibold text-brand-soft">{{
                order.orderCode
              }}</span
              ><OrderStatusBadge :status="order.status" />
            </div>
            <h3 class="mt-3 break-words text-xl font-bold">
              {{ order.courseTitle }}
            </h3>
            <p class="mt-1 text-sm text-muted">
              Giảng viên: {{ order.instructorName }}
            </p>
          </div>
          <dl class="space-y-3 text-sm">
            <div class="flex justify-between gap-4">
              <dt class="text-muted">Ngày đặt</dt>
              <dd class="text-right tabular-nums">
                {{ formatOrderTime(order.createdAt) }}
              </dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-muted">Phương thức</dt>
              <dd class="text-right">
                {{ paymentMethodLabel(order.paymentMethod) }}
              </dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-muted">Giá khóa học</dt>
              <dd class="tabular-nums">
                {{ formatCoursePrice(order.originalPrice) }}
              </dd>
            </div>
            <div
              v-if="
                order.discountPrice !== null &&
                order.discountPrice < order.originalPrice
              "
              class="flex justify-between gap-4"
            >
              <dt class="text-muted">Giá ưu đãi khóa học</dt>
              <dd class="tabular-nums">
                {{ formatCoursePrice(order.discountPrice) }}
              </dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-muted">Mã giảm giá</dt>
              <dd class="break-all text-right font-medium">
                {{ order.couponCode || 'Không sử dụng' }}
              </dd>
            </div>
            <div
              v-if="order.discountAmount > 0"
              class="flex justify-between gap-4"
            >
              <dt class="text-muted">Giảm từ mã</dt>
              <dd class="tabular-nums text-teal">
                −{{ formatCoursePrice(order.discountAmount) }}
              </dd>
            </div>
            <div
              class="flex items-center justify-between gap-4 border-t border-surface-3 pt-3"
            >
              <dt class="font-semibold">Giá trị đơn hàng</dt>
              <dd class="text-xl font-bold tabular-nums">
                {{ formatCoursePrice(order.finalAmount) }}
              </dd>
            </div>
          </dl>
          <div
            v-if="order.paymentReviewReason"
            class="manage-alert-warning text-sm"
          >
            {{ order.paymentReviewReason }}
          </div>
          <section class="border-t border-surface-3 pt-4">
            <h3 class="text-sm font-semibold">Thông tin thanh toán</h3>
            <dl class="mt-3 space-y-3 text-sm">
              <div v-if="order.paidAt" class="flex justify-between gap-4">
                <dt class="text-muted">Thanh toán lúc</dt>
                <dd class="text-right tabular-nums">
                  {{ formatOrderTime(order.paidAt) }}
                </dd>
              </div>
              <div
                v-if="order.status === 'PENDING'"
                class="flex justify-between gap-4"
              >
                <dt class="text-muted">Hạn thanh toán</dt>
                <dd class="text-right tabular-nums">
                  {{ formatOrderTime(order.expiresAt) }}
                </dd>
              </div>
              <div v-if="order.cancelledAt" class="flex justify-between gap-4">
                <dt class="text-muted">Đóng đơn lúc</dt>
                <dd class="text-right tabular-nums">
                  {{ formatOrderTime(order.cancelledAt) }}
                </dd>
              </div>
              <div v-if="order.transactionReference">
                <dt class="text-muted">Mã giao dịch</dt>
                <dd class="mt-1 break-all font-medium">
                  {{ order.transactionReference }}
                </dd>
              </div>
              <div v-if="order.cancelReason">
                <dt class="text-muted">Lý do đóng đơn</dt>
                <dd class="mt-1">{{ order.cancelReason }}</dd>
              </div>
            </dl>
            <p v-if="!order.paidAt" class="mt-3 text-sm text-muted">
              Chưa ghi nhận thanh toán hoàn tất cho đơn hàng này.
            </p>
            <button
              type="button"
              class="mt-4 text-sm font-semibold text-brand-soft hover:underline"
              @click="$emit('transactions', order.id)"
            >
              Xem giao dịch của đơn này
            </button>
          </section>
        </div>
      </div>
      <footer
        class="flex flex-wrap justify-end gap-2 border-t border-surface-3 p-4"
      >
        <button
          type="button"
          class="manage-button-secondary"
          @click="$emit('close')"
        >
          Đóng
        </button>
        <StudentOrderAction
          v-if="order && !busy && !error"
          :order="order"
          :owned-course-ids="ownedCourseIds"
          @click="$emit('close')"
        />
      </footer>
    </div>
  </dialog>
</template>
