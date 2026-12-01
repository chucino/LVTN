<script setup lang="ts">
import { computed, onScopeDispose, ref } from 'vue';
import { ArrowRight, ChevronDown, RefreshCw, Search } from 'lucide-vue-next';
import AppPagination from '@/components/ui/AppPagination.vue';
import OrderStatusBadge from '@/components/order/OrderStatusBadge.vue';
import StudentOrderAction from '@/components/order/StudentOrderAction.vue';
import StudentOrderDrawer from '@/components/order/StudentOrderDrawer.vue';
import { useStudentOrders } from '@/composables/useStudentOrders';
import { formatCoursePrice } from '@/lib/course-format';
import {
  formatOrderTime,
  getOrderErrorMessage,
  orderStatusLabels,
} from '@/lib/student-orders';
import { ordersApi } from '@/services/orders.api';
import type { OrderDetail } from '@/types/order';

withDefaults(defineProps<{ ownedCourseIds?: string[] }>(), {
  ownedCourseIds: () => [],
});
const {
  view,
  filters,
  data,
  page,
  loading,
  error,
  load,
  resetFilters,
  showOrderTransactions,
} = useStudentOrders();
const summary = computed(() => data.value?.summary);
const hasFilters = computed(
  () =>
    !!(
      filters.keyword ||
      (view.value === 'orders' && filters.status) ||
      filters.from ||
      filters.to ||
      filters.orderId ||
      filters.sort !== 'newest'
    ),
);
const detailOpen = ref(false);
const detailOrder = ref<OrderDetail | null>(null);
const detailBusy = ref(false);
const detailError = ref<string | null>(null);
const filtersExpanded = ref(false);
const ordersTab = ref<HTMLButtonElement | null>(null);
const transactionsTab = ref<HTMLButtonElement | null>(null);
function selectView(target: 'orders' | 'transactions') {
  view.value = target;
  (target === 'orders' ? ordersTab : transactionsTab).value?.focus();
}
let detailId = '';
let detailVersion = 0;
let detailController: AbortController | undefined;
async function openOrder(id: string) {
  const request = ++detailVersion;
  detailId = id;
  detailOpen.value = true;
  detailBusy.value = true;
  detailError.value = null;
  detailController?.abort();
  detailController = new AbortController();
  try {
    const result = await ordersApi.getOrderById(id, detailController.signal);
    if (request !== detailVersion) return;
    detailOrder.value = result;
    void load(page.value, true);
  } catch (cause) {
    if (request === detailVersion)
      detailError.value = getOrderErrorMessage(cause);
  } finally {
    if (request === detailVersion) detailBusy.value = false;
  }
}
function closeDetail() {
  detailOpen.value = false;
  ++detailVersion;
  detailController?.abort();
}
function showTransactions(id: string) {
  closeDetail();
  showOrderTransactions(id);
}
onScopeDispose(() => {
  ++detailVersion;
  detailController?.abort();
});
</script>

<template>
  <section
    class="min-w-0 flex-1 space-y-5 bg-surface p-[var(--space-panel)] sm:p-[var(--space-panel-lg)]"
    aria-labelledby="student-orders-heading"
  >
    <header class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 id="student-orders-heading" class="text-lg font-semibold">
          Đơn hàng & Giao dịch
        </h2>
      </div>
      <button
        type="button"
        class="manage-button-secondary manage-button-compact"
        :disabled="loading"
        @click="load(page, true)"
      >
        <RefreshCw
          class="h-3.5 w-3.5"
          :class="{ 'animate-spin': loading }"
        />Làm mới
      </button>
    </header>

    <dl
      class="grid grid-cols-2 gap-3 xl:grid-cols-4"
      aria-label="Tổng quan đơn hàng"
    >
      <div class="min-w-0 rounded-lg border border-surface-3 p-3.5">
        <dt class="text-xs text-muted">Giá trị các đơn hoàn tất</dt>
        <dd class="mt-2 break-words text-2xl font-semibold tabular-nums">
          {{ summary ? formatCoursePrice(summary.totalPaid) : '—' }}
        </dd>
      </div>
      <div class="rounded-lg border border-surface-3 p-3.5">
        <dt class="text-xs text-muted">Tổng số đơn hàng</dt>
        <dd class="mt-2 text-2xl font-semibold tabular-nums">
          {{ summary?.totalOrders ?? '—' }}
        </dd>
      </div>
      <div class="rounded-lg border border-surface-3 p-3.5">
        <dt class="text-xs text-muted">Đơn hoàn tất</dt>
        <dd
          class="mt-2 text-2xl font-semibold tabular-nums"
          :class="summary?.completedOrders ? 'text-teal' : ''"
        >
          {{ summary?.completedOrders ?? '—' }}
        </dd>
      </div>
      <div class="rounded-lg border border-surface-3 p-3.5">
        <dt class="text-xs text-muted" title="Gồm đơn đã hủy và đơn quá hạn">
          Đã hủy
        </dt>
        <dd class="mt-2 text-2xl font-semibold tabular-nums">
          {{ summary?.cancelledOrders ?? '—' }}
        </dd>
      </div>
    </dl>

    <div
      class="flex gap-1 border-b border-surface-3 pb-2"
      role="tablist"
      aria-label="Đơn hàng và lịch sử giao dịch"
    >
      <button
        id="student-orders-tab"
        ref="ordersTab"
        :tabindex="view === 'orders' ? 0 : -1"
        type="button"
        role="tab"
        aria-controls="student-orders-list"
        :aria-selected="view === 'orders'"
        class="min-h-[var(--control-height)] rounded-lg px-3 py-2 text-sm font-semibold"
        :class="
          view === 'orders'
            ? 'bg-tint text-brand-soft'
            : 'text-muted hover:bg-ground'
        "
        @click="view = 'orders'"
        @keydown.right.prevent="selectView('transactions')"
        @keydown.left.prevent="selectView('transactions')"
        @keydown.end.prevent="selectView('transactions')"
      >
        Đơn hàng
      </button>
      <button
        id="student-transactions-tab"
        ref="transactionsTab"
        :tabindex="view === 'transactions' ? 0 : -1"
        type="button"
        role="tab"
        aria-controls="student-transactions-list"
        :aria-selected="view === 'transactions'"
        class="min-h-[var(--control-height)] rounded-lg px-3 py-2 text-sm font-semibold"
        :class="
          view === 'transactions'
            ? 'bg-tint text-brand-soft'
            : 'text-muted hover:bg-ground'
        "
        @click="view = 'transactions'"
        @keydown.left.prevent="selectView('orders')"
        @keydown.right.prevent="selectView('orders')"
        @keydown.home.prevent="selectView('orders')"
      >
        Lịch sử giao dịch
      </button>
    </div>

    <div class="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-12">
      <label
        class="min-w-0"
        :class="view === 'orders' ? 'xl:col-span-4' : 'xl:col-span-6'"
        ><span class="mb-1.5 block text-xs font-medium text-muted">{{
          view === 'orders' ? 'Tìm đơn hàng' : 'Tìm giao dịch'
        }}</span>
        <div class="relative">
          <Search
            class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          /><input
            v-model="filters.keyword"
            type="search"
            maxlength="120"
            class="manage-input pl-9"
            :placeholder="
              view === 'orders'
                ? 'Mã đơn hoặc tên khóa học…'
                : 'Mã giao dịch, mã đơn, khóa học…'
            "
            @input="filters.orderId = ''"
          /></div
      ></label>
      <label v-if="view === 'orders'" class="min-w-0 xl:col-span-2"
        ><span class="mb-1.5 block text-xs font-medium text-muted"
          >Trạng thái đơn</span
        ><select v-model="filters.status" class="manage-input">
          <option value="">Tất cả trạng thái</option>
          <option
            v-for="(label, status) in orderStatusLabels"
            :key="status"
            :value="status"
          >
            {{ label }}
          </option>
        </select></label
      >
      <button
        type="button"
        class="flex min-h-[var(--control-height)] items-center justify-between gap-2 text-sm font-medium text-muted sm:col-span-2 xl:hidden"
        :aria-expanded="filtersExpanded"
        aria-controls="student-order-advanced-filters"
        @click="filtersExpanded = !filtersExpanded"
      >
        Thời gian & sắp xếp
        <ChevronDown
          class="h-4 w-4"
          :class="{ 'rotate-180': filtersExpanded }"
        />
      </button>
      <div
        id="student-order-advanced-filters"
        :class="
          filtersExpanded
            ? 'grid gap-3 sm:col-span-2 sm:grid-cols-3 xl:contents'
            : 'hidden xl:contents'
        "
      >
        <label class="min-w-0 xl:col-span-2"
          ><span class="mb-1.5 block text-xs font-medium text-muted">{{
            view === 'orders' ? 'Đặt từ ngày' : 'Ghi nhận từ ngày'
          }}</span
          ><input
            v-model="filters.from"
            type="date"
            class="manage-input"
            :max="filters.to || undefined"
        /></label>
        <label class="min-w-0 xl:col-span-2"
          ><span class="mb-1.5 block text-xs font-medium text-muted"
            >Đến ngày</span
          ><input
            v-model="filters.to"
            type="date"
            class="manage-input"
            :min="filters.from || undefined"
        /></label>
        <label class="min-w-0 xl:col-span-2"
          ><span class="mb-1.5 block text-xs font-medium text-muted"
            >Sắp xếp</span
          ><select v-model="filters.sort" class="manage-input">
            <option value="newest">Gần đây nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="amount_desc">Số tiền giảm dần</option>
            <option value="amount_asc">Số tiền tăng dần</option>
          </select></label
        >
      </div>
    </div>
    <div
      class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted"
    >
      <p v-if="view === 'transactions'">
        Chỉ gồm giao dịch thành công. Khoảng ngày lọc theo thời điểm ghi nhận.
      </p>
      <p v-else-if="data">{{ data.total }} đơn phù hợp</p>
      <p v-else>Đơn hàng của bạn</p>
      <button
        v-if="hasFilters"
        type="button"
        class="font-semibold text-brand-soft hover:underline"
        @click="resetFilters"
      >
        Xóa bộ lọc{{ filters.orderId ? ' đơn hàng' : '' }}
      </button>
    </div>

    <div
      v-if="loading"
      class="space-y-3"
      aria-busy="true"
      aria-label="Đang tải đơn hàng và giao dịch"
    >
      <div v-for="i in 3" :key="i" class="nc-skeleton h-16 bg-ground" />
    </div>
    <div v-else-if="error" class="manage-alert-error flex-wrap" role="alert">
      <p class="flex-1">{{ error }}</p>
      <button
        type="button"
        class="manage-button-secondary"
        @click="load(page, true)"
      >
        Thử lại
      </button>
    </div>
    <div
      v-else-if="data && data.total === 0"
      class="rounded-lg bg-ground px-4 py-8 text-center"
    >
      <h3 class="text-base font-semibold">
        {{
          hasFilters
            ? 'Không có kết quả phù hợp'
            : view === 'orders'
              ? 'Bạn chưa có đơn hàng nào'
              : 'Chưa có giao dịch thanh toán thành công'
        }}
      </h3>
      <p class="mt-2 text-sm text-muted">
        {{
          hasFilters
            ? 'Bạn có thể đổi từ khóa, khoảng ngày hoặc xóa bộ lọc.'
            : view === 'orders'
              ? 'Đơn mua khóa học Pro sẽ được hiển thị tại đây.'
              : 'Giao dịch sẽ xuất hiện khi hệ thống xác nhận thanh toán.'
        }}
      </p>
      <button
        v-if="hasFilters"
        type="button"
        class="manage-button-secondary mt-4"
        @click="resetFilters"
      >
        Xóa bộ lọc</button
      ><router-link
        v-else-if="view === 'orders'"
        :to="{ name: 'Courses', query: { type: 'PRO' } }"
        class="manage-button-secondary mt-4"
        >Khám phá khóa học<ArrowRight class="h-4 w-4"
      /></router-link>
    </div>

    <div
      v-else-if="data && view === 'orders'"
      id="student-orders-list"
      role="tabpanel"
      aria-labelledby="student-orders-tab"
    >
      <div class="hidden overflow-x-auto xl:block">
        <table class="w-full min-w-[800px] text-left text-sm">
          <thead class="border-b border-surface-3 text-xs text-muted">
            <tr>
              <th class="manage-cell-heading text-left">Khóa học</th>
              <th class="manage-cell-heading text-left">Mã đơn hàng</th>
              <th class="manage-cell-heading text-left">Ngày đặt</th>
              <th class="manage-cell-heading text-right">Số tiền</th>
              <th class="manage-cell-heading text-left">Trạng thái</th>
              <th class="manage-cell-heading text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-3">
            <tr v-for="order in data.orders" :key="order.id">
              <td class="manage-cell max-w-64">
                <p class="break-words font-semibold">
                  {{ order.courseTitle }}
                </p>
              </td>
              <td class="manage-cell">
                <button
                  type="button"
                  class="font-semibold text-brand-soft hover:underline"
                  :aria-label="`Xem chi tiết đơn ${order.orderCode}`"
                  @click="openOrder(order.id)"
                >
                  {{ order.orderCode }}
                </button>
              </td>
              <td class="manage-cell text-xs tabular-nums text-muted">
                {{ formatOrderTime(order.createdAt) }}
              </td>
              <td class="manage-cell text-right">
                <p class="whitespace-nowrap font-semibold tabular-nums">
                  {{ formatCoursePrice(order.finalAmount) }}
                </p>
              </td>
              <td class="manage-cell">
                <OrderStatusBadge :status="order.status" />
                <p
                  v-if="order.paymentReviewReason"
                  class="mt-1 text-xs text-amber-700"
                >
                  Cần kiểm tra
                </p>
              </td>
              <td class="manage-cell text-right">
                <StudentOrderAction
                  :order="order"
                  :owned-course-ids="ownedCourseIds"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="space-y-3 xl:hidden">
        <article
          v-for="order in data.orders"
          :key="order.id"
          class="rounded-lg border border-surface-3 p-3.5"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="min-w-0 break-words text-sm font-semibold">
              {{ order.courseTitle }}
            </h3>
            <OrderStatusBadge :status="order.status" />
          </div>
          <div class="mt-2 text-xs">
            <span class="text-muted">Mã đơn hàng: </span>
            <button
              type="button"
              class="font-semibold text-brand-soft hover:underline"
              @click="openOrder(order.id)"
            >
              {{ order.orderCode }}
            </button>
          </div>
          <p class="mt-1 text-xs text-muted">
            Đặt: {{ formatOrderTime(order.createdAt) }}
          </p>
          <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
            <strong class="text-sm tabular-nums">{{
              formatCoursePrice(order.finalAmount)
            }}</strong
            ><StudentOrderAction
              :order="order"
              :owned-course-ids="ownedCourseIds"
            />
          </div>
          <button
            type="button"
            class="mt-3 text-xs font-semibold text-brand-soft hover:underline"
            @click="openOrder(order.id)"
          >
            Xem chi tiết
          </button>
        </article>
      </div>
    </div>

    <div
      v-else-if="data"
      id="student-transactions-list"
      role="tabpanel"
      aria-labelledby="student-transactions-tab"
    >
      <div class="hidden overflow-x-auto xl:block">
        <table class="w-full min-w-[820px] text-left text-sm">
          <thead class="border-b border-surface-3 text-xs text-muted">
            <tr>
              <th class="manage-cell-heading text-left">Khóa học</th>
              <th class="manage-cell-heading text-left">Mã đơn hàng</th>
              <th class="manage-cell-heading text-left">Mã giao dịch</th>
              <th class="manage-cell-heading text-right">Số tiền</th>
              <th class="manage-cell-heading text-left">
                Thời gian thanh toán
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-3">
            <tr v-for="tx in data.transactions" :key="tx.id">
              <td class="manage-cell max-w-52 break-words font-semibold">
                {{ tx.courseTitle }}
              </td>
              <td class="manage-cell">
                <button
                  type="button"
                  class="text-xs font-semibold text-brand-soft hover:underline"
                  @click="openOrder(tx.orderId)"
                >
                  {{ tx.orderCode }}
                </button>
              </td>
              <td class="manage-cell max-w-52 break-all text-xs font-medium">
                {{ tx.reference }}
              </td>
              <td
                class="manage-cell whitespace-nowrap text-right font-semibold tabular-nums"
              >
                {{ formatCoursePrice(tx.amount) }}
              </td>
              <td class="manage-cell text-xs tabular-nums text-muted">
                {{ formatOrderTime(tx.transactionDateTime || tx.createdAt) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="space-y-3 xl:hidden">
        <article
          v-for="tx in data.transactions"
          :key="tx.id"
          class="rounded-lg border border-surface-3 p-3.5"
        >
          <h3 class="break-words text-sm font-semibold">
            {{ tx.courseTitle }}
          </h3>
          <div class="mt-2 text-xs">
            <span class="text-muted">Mã đơn hàng: </span>
            <button
              type="button"
              class="font-semibold text-brand-soft hover:underline"
              @click="openOrder(tx.orderId)"
            >
              {{ tx.orderCode }}
            </button>
          </div>
          <p class="mt-2 break-all text-xs">
            <span class="text-muted">Mã giao dịch: </span>{{ tx.reference }}
          </p>
          <div class="mt-3 flex flex-wrap justify-between gap-2 text-sm">
            <strong class="tabular-nums">{{
              formatCoursePrice(tx.amount)
            }}</strong>
          </div>
          <p class="mt-2 text-xs text-muted">
            Thanh toán:
            {{ formatOrderTime(tx.transactionDateTime || tx.createdAt) }}
          </p>
        </article>
      </div>
    </div>
    <AppPagination
      v-if="data"
      :page="page"
      :total-pages="data.totalPages"
      :busy="loading || !!error"
      :label="
        view === 'orders'
          ? 'Phân trang đơn hàng của tôi'
          : 'Phân trang giao dịch của tôi'
      "
      @change="load($event)"
    />
    <StudentOrderDrawer
      :open="detailOpen"
      :order="detailOrder"
      :busy="detailBusy"
      :error="detailError"
      :owned-course-ids="ownedCourseIds"
      @close="closeDetail"
      @retry="openOrder(detailId)"
      @transactions="showTransactions"
    />
  </section>
</template>
