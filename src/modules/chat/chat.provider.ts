import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';

export type ProviderName = 'gemini' | 'openai';
export interface ProviderConfig {
  provider: ProviderName;
  model: string;
  apiKey: string;
}
export function providerFailure(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as {
    status?: number;
    statusCode?: number;
    code?: string;
    name?: string;
    cause?: unknown;
  };
  const status = Number(e.status ?? e.statusCode);
  if (
    [401, 403, 404, 408, 429].includes(status) ||
    (status >= 500 && status <= 599)
  )
    return true;
  if (
    [
      'ECONNRESET',
      'ECONNREFUSED',
      'ENOTFOUND',
      'ETIMEDOUT',
      'EAI_AGAIN',
    ].includes(e.code ?? '')
  )
    return true;
  if (
    [
      'TimeoutError',
      'APIConnectionError',
      'APIConnectionTimeoutError',
    ].includes(e.name ?? '')
  )
    return true;
  return e.cause !== undefined && e.cause !== error
    ? providerFailure(e.cause)
    : false;
}

// One session per run: no shared user state and at most one switch per run.
export class ProviderSession {
  private secondary = false;
  constructor(
    private readonly primary: () => ChatOpenAI,
    private readonly fallback: (() => ChatOpenAI) | undefined,
    private readonly signal: AbortSignal,
    private readonly onFallback: () => void,
    private readonly timeoutMs: number,
  ) {}
  private async attempt<T>(
    factory: () => ChatOpenAI,
    call: (model: ChatOpenAI, signal: AbortSignal) => Promise<T>,
  ): Promise<T> {
    this.signal.throwIfAborted();
    const abort = new AbortController();
    const onAbort = () => abort.abort(this.signal.reason);
    this.signal.addEventListener('abort', onAbort, { once: true });
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        const error = new DOMException('Provider timeout', 'TimeoutError');
        abort.abort(error);
        reject(error);
      }, this.timeoutMs);
    });
    const cancelled = new Promise<never>((_, reject) =>
      abort.signal.addEventListener(
        'abort',
        () => reject(abort.signal.reason),
        { once: true },
      ),
    );
    try {
      return await Promise.race([
        call(factory(), abort.signal),
        timeout,
        cancelled,
      ]);
    } finally {
      clearTimeout(timer!);
      this.signal.removeEventListener('abort', onAbort);
    }
  }
  async invoke<T>(
    call: (model: ChatOpenAI, signal: AbortSignal) => Promise<T>,
  ): Promise<T> {
    try {
      return await this.attempt(
        this.secondary ? this.fallback! : this.primary,
        call,
      );
    } catch (error) {
      this.signal.throwIfAborted();
      if (this.secondary || !this.fallback || !providerFailure(error))
        throw error;
      this.secondary = true;
      this.onFallback();
      return this.attempt(this.fallback, call);
    }
  }
}
@Injectable()
export class ChatProvider {
  constructor(private readonly config: ConfigService) {}
  private configuration(
    slot: 'PRIMARY' | 'FALLBACK',
  ): ProviderConfig | undefined {
    const apiKey = this.config.get<string>(`CHAT_${slot}_API_KEY`);
    if (!apiKey) return undefined;
    const provider = this.config.get<string>(`CHAT_${slot}_PROVIDER`, 'gemini');
    if (provider !== 'gemini' && provider !== 'openai')
      throw new ServiceUnavailableException('Provider AI không hợp lệ');
    const model = this.config.get<string>(
      `CHAT_${slot}_MODEL`,
      provider === 'gemini' ? 'gemini-3.5-flash-lite' : '',
    );
    if (!model) throw new ServiceUnavailableException('Chưa cấu hình model AI');
    return { provider, model, apiKey };
  }
  private create(c: ProviderConfig): ChatOpenAI {
    return new ChatOpenAI({
      apiKey: c.apiKey,
      model: c.model,
      maxTokens: 2048,
      // Minimal reasoning for the verified Gemini routing/validation configuration.
      reasoning: c.provider === 'gemini' ? { effort: 'minimal' } : undefined,
      maxRetries: 0,
      useResponsesApi: false,
      configuration: {
        baseURL:
          c.provider === 'gemini'
            ? 'https://generativelanguage.googleapis.com/v1beta/openai/'
            : 'https://api.openai.com/v1',
      },
    });
  }
  session(signal: AbortSignal, onFallback: () => void): ProviderSession {
    if (this.config.get('CHAT_ENABLED') !== 'true')
      throw new ServiceUnavailableException('AI chưa được bật');
    const primary = this.configuration('PRIMARY');
    if (!primary)
      throw new ServiceUnavailableException('Chưa cấu hình API chính');
    const fallback = this.configuration('FALLBACK');
    // 3 graph calls, one switch, fit comfortably within the 60-second run deadline.
    const timeoutMs = Math.max(
      1000,
      Math.min(
        10000,
        Number(this.config.get('CHAT_PROVIDER_TIMEOUT_MS', 10000)) || 10000,
      ),
    );
    return new ProviderSession(
      () => this.create(primary),
      fallback ? () => this.create(fallback) : undefined,
      signal,
      onFallback,
      timeoutMs,
    );
  }
}
