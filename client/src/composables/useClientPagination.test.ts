import { afterEach, describe, expect, it } from 'vitest';
import { computed, effectScope, ref, type EffectScope } from 'vue';
import { useClientPagination } from '@/composables/useClientPagination';
import { normalizePage } from '@/lib/pagination';

const scopes: EffectScope[] = [];
afterEach(() => { scopes.splice(0).forEach((scope) => scope.stop()); });

function list(count: number, size: number) {
  const source = ref(Array.from({ length: count }, (_, index) => index + 1));
  const filter = ref('all');
  const filtered = computed(() => {
    if (filter.value === 'all') return source.value;
    return source.value.filter((id) => filter.value === 'after-first' ? id > 1 : id % 2 === 0);
  });
  const scope = effectScope();
  scopes.push(scope);
  const pagination = scope.run(() => useClientPagination(filtered, size, [filter]))!;
  return { source, filter, ...pagination };
}

describe('client list pagination', () => {
  it('shows six student courses and the remaining five without overlap', () => {
    const state = list(11, 6);
    expect(state.items.value).toEqual([1, 2, 3, 4, 5, 6]);
    expect(state.totalPages.value).toBe(2);
    state.setPage(2);
    expect(state.items.value).toEqual([7, 8, 9, 10, 11]);
    state.setPage(1);
    expect(state.items.value).toHaveLength(6);
  });

  it('splits seven authorized reports into pages of three, three and one', () => {
    const state = list(7, 3);
    expect(state.items.value).toEqual([1, 2, 3]);
    state.setPage(2);
    expect(state.items.value).toEqual([4, 5, 6]);
    state.setPage(3);
    expect(state.items.value).toEqual([7]);
  });

  it('does not add an extra page for an exact multiple', () => {
    expect(list(12, 6).totalPages.value).toBe(2);
  });

  it('keeps an empty or one-item list on page one', () => {
    const empty = list(0, 6);
    empty.setPage(2);
    expect(empty.page.value).toBe(1);
    expect(empty.totalPages.value).toBe(1);
    expect(empty.items.value).toEqual([]);
    expect(list(1, 6).items.value).toEqual([1]);
  });

  it('resets to page one when a filter changes, even if its page count is unchanged', () => {
    const state = list(8, 3);
    state.setPage(2);
    state.filter.value = 'after-first';
    expect(state.totalPages.value).toBe(3);
    expect(state.page.value).toBe(1);
    expect(state.items.value).toEqual([2, 3, 4]);
  });

  it('moves to the last valid page when refreshed data shrinks', () => {
    const state = list(7, 3);
    state.setPage(3);
    state.source.value = [1, 2, 3, 4];
    expect(state.page.value).toBe(2);
    expect(state.items.value).toEqual([4]);
    state.source.value = [];
    expect(state.page.value).toBe(1);
    expect(state.items.value).toEqual([]);
  });

  it('does not jump back to a stale page when new data arrives', () => {
    const state = list(7, 3);
    state.setPage(3);
    state.source.value = [1];
    state.source.value = [1, 2, 3, 4, 5, 6, 7];
    expect(state.page.value).toBe(1);
  });

  it('rejects invalid page sizes', () => {
    for (const size of [0, -1, 1.5, NaN]) {
      expect(() => useClientPagination(ref([]), size)).toThrow(RangeError);
    }
  });
});

describe('page bounds', () => {
  it('clamps navigation to the first and last page', () => {
    expect(normalizePage(-1, 3)).toBe(1);
    expect(normalizePage(99, 3)).toBe(3);
    expect(normalizePage(2, 3)).toBe(2);
  });

  it('normalizes zero totals and invalid numeric input', () => {
    expect(normalizePage(0, 0)).toBe(1);
    expect(normalizePage(NaN, 2)).toBe(1);
    expect(normalizePage(Infinity, 2)).toBe(1);
    expect(normalizePage(2.9, 3)).toBe(2);
    expect(normalizePage(3, NaN)).toBe(1);
  });
});
