export function normalizePage(page: number, totalPages: number): number {
  const lastPage = Number.isFinite(totalPages) ? Math.max(1, Math.floor(totalPages)) : 1;
  const requestedPage = Number.isFinite(page) ? Math.trunc(page) : 1;
  return Math.min(lastPage, Math.max(1, requestedPage));
}
