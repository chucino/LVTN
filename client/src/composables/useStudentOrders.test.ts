import { afterEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, type EffectScope } from 'vue';
import type { MyOrderHistoryResponse } from '@/types/order';
import { useStudentOrders } from './useStudentOrders';

const api = vi.hoisted(() => ({ getMyHistory: vi.fn() }));
vi.mock('@/services/orders.api', () => ({ ordersApi: api }));
vi.mock('vue', async (importActual) => ({
  ...(await importActual<typeof import('vue')>()),
  onMounted: vi.fn(),
}));
const scopes: EffectScope[] = [];
const empty = (page = 1): MyOrderHistoryResponse => ({
  orders: [],
  transactions: [],
  total: 0,
  totalPages: 1,
  page,
  limit: 5,
  summary: {
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    totalPaid: 0,
    totalTransactions: 0,
  },
});
function state() {
  const scope = effectScope();
  scopes.push(scope);
  return scope.run(useStudentOrders)!;
}
function pending() {
  let resolve!: (result: MyOrderHistoryResponse) => void;
  const promise = new Promise<MyOrderHistoryResponse>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
afterEach(() => {
  scopes.splice(0).forEach((scope) => scope.stop());
  vi.clearAllMocks();
});

describe('student history request state', () => {
  it('discards stale responses after a new page request', async () => {
    const first = pending();
    const second = pending();
    api.getMyHistory
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const s = state();
    const requestA = s.load(1);
    const requestB = s.load(2);
    second.resolve(empty(2));
    await requestB;
    first.resolve(empty(1));
    await requestA;
    expect(s.page.value).toBe(2);
    expect(s.loading.value).toBe(false);
    expect(api.getMyHistory.mock.calls[0]![1].aborted).toBe(true);
  });
  it('distinguishes a failed request from an empty history and retries', async () => {
    api.getMyHistory
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(empty());
    const s = state();
    await s.load();
    expect(s.data.value).toBeNull();
    expect(s.error.value).toContain('đơn hàng');
    await s.load(1, true);
    expect(s.error.value).toBeNull();
    expect(s.data.value?.total).toBe(0);
  });
  it('resets pagination when status changes and keeps the shared five row limit', async () => {
    api.getMyHistory.mockResolvedValue(empty());
    const s = state();
    await s.load(4);
    s.filters.status = 'CANCELLED';
    await nextTick();
    expect(api.getMyHistory).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, limit: 5, status: 'CANCELLED' }),
      expect.any(AbortSignal),
    );
  });
  it('links transactions to one order without carrying incompatible date and status filters', async () => {
    api.getMyHistory.mockResolvedValue(empty());
    const s = state();
    s.filters.status = 'PENDING';
    s.filters.from = '2026-12-01';
    s.filters.keyword = 'old';
    s.showOrderTransactions('owned-order');
    await nextTick();
    expect(s.view.value).toBe('transactions');
    expect(api.getMyHistory).toHaveBeenLastCalledWith(
      expect.objectContaining({
        view: 'transactions',
        page: 1,
        orderId: 'owned-order',
        status: undefined,
        keyword: undefined,
        from: undefined,
      }),
      expect.any(AbortSignal),
    );
  });
});
