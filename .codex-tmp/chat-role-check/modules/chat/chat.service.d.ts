import { ChatContextService } from './chat.context.js';
import { ChatProvider } from './chat.provider.js';
import { ChatReadService } from './chat.read.service.js';
export type Emit = (event: string, data: unknown) => void;
export declare class ChatService {
    private readonly providers;
    private readonly reader;
    private readonly contexts;
    constructor(providers: ChatProvider, reader: ChatReadService, contexts: ChatContextService);
    run(userId: string | undefined, prompt: string, emit: Emit, signal: AbortSignal, conversationId?: string, owner?: string): Promise<void>;
}
