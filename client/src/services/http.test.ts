import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AxiosError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios';
import { http, setAuthTokenHandlers } from './http';

const originalAdapter = http.defaults.adapter;
const unauthorized = (config: InternalAxiosRequestConfig) =>
  Promise.reject(
    new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
      data: {},
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config,
    }),
  );
beforeEach(() => {
  setAuthTokenHandlers(
    () => null,
    async () => null,
    () => {},
  );
});
afterEach(() => {
  http.defaults.adapter = originalAdapter;
});
describe('HTTP authentication recovery', () => {
  it('refreshes once for concurrent 401s and never retries either request twice', async () => {
    let finish!: (token: string) => void;
    const refresh = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          finish = resolve;
        }),
    );
    setAuthTokenHandlers(
      () => null,
      refresh,
      () => {},
    );
    const adapter = vi.fn<AxiosAdapter>(unauthorized);
    http.defaults.adapter = adapter;
    const results = Promise.allSettled([http.get('/one'), http.get('/two')]);
    await vi.waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    finish('new-token');
    expect(
      (await results).every((result) => result.status === 'rejected'),
    ).toBe(true);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(adapter).toHaveBeenCalledTimes(4);
  });
  it('settles every queued request if rotation fails', async () => {
    let fail!: (error: Error) => void;
    const refresh = vi.fn(
      () =>
        new Promise<string>((_resolve, reject) => {
          fail = reject;
        }),
    );
    const logout = vi.fn();
    setAuthTokenHandlers(() => null, refresh, logout);
    http.defaults.adapter = unauthorized;
    const results = Promise.allSettled([http.get('/one'), http.get('/two')]);
    await vi.waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    fail(new Error('timeout'));
    expect(
      (await results).every((result) => result.status === 'rejected'),
    ).toBe(true);
    expect(logout).toHaveBeenCalledTimes(1);
  });
  it('does not recursively refresh the refresh endpoint or initial profile verification', async () => {
    const refresh = vi.fn();
    setAuthTokenHandlers(
      () => null,
      refresh,
      () => {},
    );
    http.defaults.adapter = unauthorized;
    await expect(http.post('/auth/refresh')).rejects.toBeInstanceOf(AxiosError);
    await expect(
      http.get('/auth/me', { skipAuthRefresh: true }),
    ).rejects.toBeInstanceOf(AxiosError);
    expect(refresh).not.toHaveBeenCalled();
  });
});
