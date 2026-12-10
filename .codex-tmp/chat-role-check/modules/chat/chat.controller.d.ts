import { type ChatRequest } from './chat.identity.guard.js';
import type { Response } from 'express';
import { ChatService } from './chat.service.js';
declare class ChatPromptDto {
    prompt: string;
    conversationId?: string;
}
export declare class ChatController {
    private readonly chat;
    private readonly logger;
    private readonly active;
    constructor(chat: ChatService);
    stream(userId: string | undefined, req: ChatRequest, body: ChatPromptDto, res: Response): Promise<void>;
}
export {};
