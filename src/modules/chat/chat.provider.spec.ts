import { describe, it, expect, vi, afterEach } from 'vitest';
import { ChatOpenAI } from '@langchain/openai';
import { ConfigService } from '@nestjs/config';
import {
  ChatProvider,
  ProviderSession,
  providerFailure,
} from './chat.provider.js';
afterEach(() => vi.useRealTimers());
function setup() {
  const main = {} as ChatOpenAI;
  const backup = {} as ChatOpenAI;
  const primary = vi.fn(() => main),
    fallback = vi.fn(() => backup),
    notify = vi.fn();
  const abort = new AbortController();
  return {
    main,
    backup,
    primary,
    fallback,
    notify,
    abort,
    session: new ProviderSession(primary, fallback, abort.signal, notify, 1000),
  };
}
describe('AI provider routing', () => {
  it('uses primary exclusively when healthy', async () => {
    const t = setup();
    const op = vi.fn(async () => ({ allowed: true }));
    expect(await t.session.invoke(op)).toEqual({ allowed: true });
    expect(op).toHaveBeenCalledWith(t.main, expect.any(AbortSignal));
    expect(t.fallback).not.toHaveBeenCalled();
  });
  it.each([429, 503, 401, 404])(
    'switches on API status %i and stays on secondary',
    async (status) => {
      const t = setup();
      const op = vi
        .fn()
        .mockRejectedValueOnce({ status })
        .mockResolvedValue('ok');
      expect(await t.session.invoke(op)).toBe('ok');
      await t.session.invoke(op);
      expect(t.primary).toHaveBeenCalledTimes(1);
      expect(t.fallback).toHaveBeenCalledTimes(2);
      expect(t.notify).toHaveBeenCalledTimes(1);
    },
  );
  it('does not switch when the model rejects scope', async () => {
    const t = setup();
    expect(await t.session.invoke(async () => ({ allowed: false }))).toEqual({
      allowed: false,
    });
    expect(t.fallback).not.toHaveBeenCalled();
  });
  it.each([
    { status: 400 },
    new Error('Invalid evidence ID'),
    new Error('Structured output parsing failed'),
  ])('does not switch for validation or policy errors', async (error) => {
    const t = setup();
    await expect(
      t.session.invoke(async () => {
        throw error;
      }),
    ).rejects.toBe(error);
    expect(t.fallback).not.toHaveBeenCalled();
  });
  it('times out, aborts the old request and switches', async () => {
    vi.useFakeTimers();
    const t = setup();
    let primarySignal: AbortSignal | undefined;
    const result = t.session.invoke(async (model, signal) => {
      if (model === t.main) {
        primarySignal = signal;
        return new Promise<string>(() => {});
      }
      return 'backup';
    });
    await vi.advanceTimersByTimeAsync(1001);
    expect(await result).toBe('backup');
    expect(primarySignal?.aborted).toBe(true);
  });
  it('never switches on user cancellation', async () => {
    const t = setup();
    const result = t.session.invoke(
      async (_model, signal) =>
        new Promise((_, reject) =>
          signal.addEventListener('abort', () => reject(signal.reason)),
        ),
    );
    const assertion = expect(result).rejects.toBeDefined();
    t.abort.abort();
    await assertion;
    expect(t.fallback).not.toHaveBeenCalled();
  });
  it('fails once if both providers fail', async () => {
    const t = setup();
    const op = vi.fn().mockRejectedValue({ status: 503 });
    await expect(t.session.invoke(op)).rejects.toEqual({ status: 503 });
    expect(op).toHaveBeenCalledTimes(2);
  });
  it('works without a secondary key and never invents one', async () => {
    const t = setup();
    const session = new ProviderSession(
      t.primary,
      undefined,
      t.abort.signal,
      t.notify,
      1000,
    );
    await expect(
      session.invoke(async () => {
        throw { status: 503 };
      }),
    ).rejects.toEqual({ status: 503 });
    expect(t.notify).not.toHaveBeenCalled();
  });
  it('recognizes nested network failures but not generic errors', () => {
    expect(providerFailure({ cause: { code: 'ECONNRESET' } })).toBe(true);
    expect(providerFailure(new Error('refused'))).toBe(false);
  });
  it('creates Gemini default model on the fixed Google endpoint', async () => {
    const config = new ConfigService({
      CHAT_ENABLED: 'true',
      CHAT_PRIMARY_API_KEY: 'test-only',
    });
    const session = new ChatProvider(config).session(
      new AbortController().signal,
      vi.fn(),
    );
    await session.invoke(async (model) => {
      expect(model.model).toBe('gemini-3.5-flash-lite');
      expect(model.clientConfig.baseURL).toBe(
        'https://generativelanguage.googleapis.com/v1beta/openai/',
      );
      return true;
    });
  });
});
