var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';
export function providerFailure(error) {
    if (!error || typeof error !== 'object')
        return false;
    const e = error;
    const status = Number(e.status ?? e.statusCode);
    if ([401, 403, 404, 408, 429].includes(status) ||
        (status >= 500 && status <= 599))
        return true;
    if ([
        'ECONNRESET',
        'ECONNREFUSED',
        'ENOTFOUND',
        'ETIMEDOUT',
        'EAI_AGAIN',
    ].includes(e.code ?? ''))
        return true;
    if ([
        'TimeoutError',
        'APIConnectionError',
        'APIConnectionTimeoutError',
    ].includes(e.name ?? ''))
        return true;
    return e.cause !== undefined && e.cause !== error
        ? providerFailure(e.cause)
        : false;
}
export class ProviderSession {
    primary;
    fallback;
    signal;
    onFallback;
    timeoutMs;
    secondary = false;
    constructor(primary, fallback, signal, onFallback, timeoutMs) {
        this.primary = primary;
        this.fallback = fallback;
        this.signal = signal;
        this.onFallback = onFallback;
        this.timeoutMs = timeoutMs;
    }
    async attempt(factory, call) {
        this.signal.throwIfAborted();
        const abort = new AbortController();
        const onAbort = () => abort.abort(this.signal.reason);
        this.signal.addEventListener('abort', onAbort, { once: true });
        let timer;
        const timeout = new Promise((_, reject) => {
            timer = setTimeout(() => {
                const error = new DOMException('Provider timeout', 'TimeoutError');
                abort.abort(error);
                reject(error);
            }, this.timeoutMs);
        });
        const cancelled = new Promise((_, reject) => abort.signal.addEventListener('abort', () => reject(abort.signal.reason), { once: true }));
        try {
            return await Promise.race([
                call(factory(), abort.signal),
                timeout,
                cancelled,
            ]);
        }
        finally {
            clearTimeout(timer);
            this.signal.removeEventListener('abort', onAbort);
        }
    }
    async invoke(call) {
        try {
            return await this.attempt(this.secondary ? this.fallback : this.primary, call);
        }
        catch (error) {
            this.signal.throwIfAborted();
            if (this.secondary || !this.fallback || !providerFailure(error))
                throw error;
            this.secondary = true;
            this.onFallback();
            return this.attempt(this.fallback, call);
        }
    }
}
let ChatProvider = class ChatProvider {
    config;
    constructor(config) {
        this.config = config;
    }
    configuration(slot) {
        const apiKey = this.config.get(`CHAT_${slot}_API_KEY`);
        if (!apiKey)
            return undefined;
        const provider = this.config.get(`CHAT_${slot}_PROVIDER`, 'gemini');
        if (provider !== 'gemini' && provider !== 'openai')
            throw new ServiceUnavailableException('Provider AI không hợp lệ');
        const model = this.config.get(`CHAT_${slot}_MODEL`, provider === 'gemini' ? 'gemini-3.5-flash-lite' : '');
        if (!model)
            throw new ServiceUnavailableException('Chưa cấu hình model AI');
        return { provider, model, apiKey };
    }
    create(c) {
        return new ChatOpenAI({
            apiKey: c.apiKey,
            model: c.model,
            maxTokens: 2048,
            reasoning: c.provider === 'gemini' ? { effort: 'minimal' } : undefined,
            maxRetries: 0,
            useResponsesApi: false,
            configuration: {
                baseURL: c.provider === 'gemini'
                    ? 'https://generativelanguage.googleapis.com/v1beta/openai/'
                    : 'https://api.openai.com/v1',
            },
        });
    }
    session(signal, onFallback) {
        if (this.config.get('CHAT_ENABLED') !== 'true')
            throw new ServiceUnavailableException('AI chưa được bật');
        const primary = this.configuration('PRIMARY');
        if (!primary)
            throw new ServiceUnavailableException('Chưa cấu hình API chính');
        const fallback = this.configuration('FALLBACK');
        const timeoutMs = Math.max(1000, Math.min(10000, Number(this.config.get('CHAT_PROVIDER_TIMEOUT_MS', 10000)) || 10000));
        return new ProviderSession(() => this.create(primary), fallback ? () => this.create(fallback) : undefined, signal, onFallback, timeoutMs);
    }
};
ChatProvider = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], ChatProvider);
export { ChatProvider };
//# sourceMappingURL=chat.provider.js.map