import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useAuthStore } from './auth.store';

const api = vi.hoisted(() => ({ refresh: vi.fn(), getMe: vi.fn() }));
const httpHandlers = vi.hoisted(() => ({
  refresher: null as null | (() => Promise<string | null>),
}));
vi.mock('@/services/auth.api', () => ({ authApi: api }));
vi.mock('@/services/http', () => ({
  setAuthTokenHandlers: (
    _get: unknown,
    refresh: () => Promise<string | null>,
  ) => {
    httpHandlers.refresher = refresh;
  },
}));
beforeEach(() => {
  vi.clearAllMocks();
  setActivePinia(createPinia());
});
describe('session bootstrap', () => {
  it('deduplicates refresh and user restoration across concurrent route guards', async () => {
    api.refresh.mockResolvedValue({ data: { accessToken: 'token' } });
    api.getMe.mockResolvedValue({ data: { id: 'student', role: 'STUDENT' } });
    const store = useAuthStore();
    expect(
      await Promise.all([
        store.ensureSessionRestored(),
        store.ensureSessionRestored(),
      ]),
    ).toEqual([true, true]);
    expect(api.refresh).toHaveBeenCalledTimes(1);
    expect(api.getMe).toHaveBeenCalledTimes(1);
    expect(api.getMe).toHaveBeenCalledWith(true);
    expect(store.sessionReady).toBe(true);
    await store.ensureSessionRestored();
    expect(api.refresh).toHaveBeenCalledTimes(1);
  });
  it('finishes boot as a guest on refresh rejection instead of waiting indefinitely', async () => {
    api.refresh.mockRejectedValue(new Error('timeout'));
    const store = useAuthStore();
    expect(await store.ensureSessionRestored()).toBe(false);
    expect(store.sessionReady).toBe(true);
    expect(store.isAuthenticated).toBe(false);
    expect(api.getMe).not.toHaveBeenCalled();
  });
  it('does not trust a token when profile verification fails', async () => {
    api.refresh.mockResolvedValue({ data: { accessToken: 'token' } });
    api.getMe.mockRejectedValue(new Error('unauthorized'));
    const store = useAuthStore();
    expect(await store.ensureSessionRestored()).toBe(false);
    expect(store.accessToken).toBeNull();
    expect(store.user).toBeNull();
    expect(store.sessionReady).toBe(true);
  });
  it('shares an in-flight rotation with the HTTP interceptor', async () => {
    let done!: (value: unknown) => void;
    api.refresh.mockReturnValue(
      new Promise((resolve) => {
        done = resolve;
      }),
    );
    api.getMe.mockResolvedValue({ data: { id: 'student', role: 'STUDENT' } });
    const store = useAuthStore();
    const restore = store.ensureSessionRestored();
    const token = httpHandlers.refresher!();
    done({ data: { accessToken: 'shared' } });
    expect(await restore).toBe(true);
    expect(await token).toBe('shared');
    expect(api.refresh).toHaveBeenCalledTimes(1);
  });
});
