import { computed, ref, watch, type Ref, type WatchSource } from 'vue';
import { normalizePage } from '@/lib/pagination';

/** Paginate lists already filtered and authorized by the existing API. */
export function useClientPagination<T>(
  source: Readonly<Ref<readonly T[]>>,
  pageSize: number,
  resetSources: WatchSource[] = [],
) {
  if (!Number.isInteger(pageSize) || pageSize < 1) {
    throw new RangeError('pageSize must be a positive integer');
  }
  const requestedPage = ref(1);
  const totalPages = computed(() => Math.max(1, Math.ceil(source.value.length / pageSize)));
  const page = computed(() => normalizePage(requestedPage.value, totalPages.value));
  const items = computed(() => {
    const start = (page.value - 1) * pageSize;
    return source.value.slice(start, start + pageSize);
  });

  function setPage(next: number) {
    requestedPage.value = normalizePage(next, totalPages.value);
  }
  function reset() {
    requestedPage.value = 1;
  }

  watch(totalPages, () => setPage(requestedPage.value), { flush: 'sync' });
  if (resetSources.length) watch(resetSources, reset, { flush: 'sync' });

  return { page, totalPages, items, setPage, reset };
}
