import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';
export type ProviderName = 'gemini' | 'openai';
export interface ProviderConfig {
    provider: ProviderName;
    model: string;
    apiKey: string;
}
export declare function providerFailure(error: unknown): boolean;
export declare class ProviderSession {
    private readonly primary;
    private readonly fallback;
    private readonly signal;
    private readonly onFallback;
    private readonly timeoutMs;
    private secondary;
    constructor(primary: () => ChatOpenAI, fallback: (() => ChatOpenAI) | undefined, signal: AbortSignal, onFallback: () => void, timeoutMs: number);
    private attempt;
    invoke<T>(call: (model: ChatOpenAI, signal: AbortSignal) => Promise<T>): Promise<T>;
}
export declare class ChatProvider {
    private readonly config;
    constructor(config: ConfigService);
    private configuration;
    private create;
    session(signal: AbortSignal, onFallback: () => void): ProviderSession;
}
