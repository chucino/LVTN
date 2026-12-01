import { onMounted, onScopeDispose, reactive, ref, watch } from 'vue';
import { ordersApi } from '@/services/orders.api';
import { getOrderErrorMessage, orderDateBounds } from '@/lib/student-orders';
import type {
  MyOrderHistoryResponse,
  OrderHistorySort,
  OrderHistoryView,
  OrderStatus,
} from '@/types/order';

export function useStudentOrders() {
  const view = ref<OrderHistoryView>('orders');
  const filters = reactive({
    keyword: '',
    status: '' as '' | OrderStatus,
    from: '',
    to: '',
    sort: 'newest' as OrderHistorySort,
    orderId: '',
  });
  const data = ref<MyOrderHistoryResponse | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const page = ref(1);
  let version = 0;
  let controller: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastKey = '';

  async function load(targetPage = page.value, force = false) {
    let dates: ReturnType<typeof orderDateBounds>;
    try {
      dates = orderDateBounds(filters.from, filters.to);
    } catch (cause) {
      ++version;
      controller?.abort();
      loading.value = false;
      error.value =
        cause instanceof Error ? cause.message : 'Khoảng ngày không hợp lệ.';
      return;
    }
    const query = {
      view: view.value,
      page: targetPage,
      limit: 5,
      keyword: filters.keyword.trim() || undefined,
      status: view.value === 'orders' ? filters.status || undefined : undefined,
      orderId: filters.orderId || undefined,
      sort: filters.sort,
      ...dates,
    };
    const key = JSON.stringify(query);
    if (!force && key === lastKey && !error.value) return;
    lastKey = key;
    const requestVersion = ++version;
    controller?.abort();
    controller = new AbortController();
    loading.value = true;
    error.value = null;
    try {
      const result = await ordersApi.getMyHistory(query, controller.signal);
      if (requestVersion !== version) return;
      data.value = result;
      page.value = result.page;
    } catch (cause) {
      if (requestVersion === version) error.value = getOrderErrorMessage(cause);
    } finally {
      if (requestVersion === version) loading.value = false;
    }
  }
  function resetFilters() {
    Object.assign(filters, {
      keyword: '',
      status: '',
      from: '',
      to: '',
      sort: 'newest',
      orderId: '',
    });
    void load(1, true);
  }
  function showOrderTransactions(orderId: string) {
    filters.keyword = '';
    filters.status = '';
    filters.orderId = orderId;
    filters.from = '';
    filters.to = '';
    view.value = 'transactions';
    void load(1, true);
  }
  watch(
    () => filters.keyword,
    () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void load(1);
      }, 300);
    },
  );
  watch(
    [
      view,
      () => filters.status,
      () => filters.from,
      () => filters.to,
      () => filters.sort,
      () => filters.orderId,
    ],
    () => {
      void load(1);
    },
  );
  onMounted(() => {
    void load(1);
  });
  onScopeDispose(() => {
    ++version;
    clearTimeout(timer);
    controller?.abort();
  });
  return {
    view,
    filters,
    data,
    page,
    loading,
    error,
    load,
    resetFilters,
    showOrderTransactions,
  };
}
