var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ChatController_1;
import { Public } from '../../common/decorators/public.decorator.js';
import { ChatIdentityGuard } from './chat.identity.guard.js';
import { Body, Req, UseGuards, Controller, Post, Res, HttpException, Logger, HttpCode, } from '@nestjs/common';
import { IsString, Length, IsOptional, IsUUID } from 'class-validator';
import { Throttle } from '@nestjs/throttler';
import { randomUUID } from 'node:crypto';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ChatService } from './chat.service.js';
class ChatPromptDto {
    prompt;
    conversationId;
}
__decorate([
    IsString(),
    Length(1, 1500),
    __metadata("design:type", String)
], ChatPromptDto.prototype, "prompt", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], ChatPromptDto.prototype, "conversationId", void 0);
let ChatController = ChatController_1 = class ChatController {
    chat;
    logger = new Logger(ChatController_1.name);
    active = new Set();
    constructor(chat) {
        this.chat = chat;
    }
    async stream(userId, req, body, res) {
        const activeKey = userId ?? `guest-ip:${req.ip}`;
        if (this.active.has(activeKey))
            throw new HttpException('Đang xử lý phản hồi', 429);
        this.active.add(activeKey);
        const abort = new AbortController();
        const timer = setTimeout(() => abort.abort(), 60000);
        res.on('close', () => abort.abort());
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders();
        const runId = randomUUID();
        let sequence = 0;
        const emit = (event, data) => {
            if (!res.destroyed && !abort.signal.aborted)
                res.write(`id: ${runId}:${++sequence}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        };
        const heartbeat = setInterval(() => {
            if (!res.destroyed)
                res.write(': ping\n\n');
        }, 15000);
        try {
            emit('run.started', { runId });
            await this.chat.run(userId, body.prompt, emit, abort.signal, body.conversationId, req.chatOwner);
            emit('run.completed', { runId });
        }
        catch (error) {
            const status = error instanceof HttpException
                ? error.getStatus()
                : Number(error?.status) || 500;
            this.logger.warn(`Chat run ${runId} failed; status=${status}; cancelled=${abort.signal.aborted}`);
            if (!res.destroyed)
                res.write(`event: run.failed\ndata: ${JSON.stringify({ message: 'Không thể xử lý yêu cầu. Kiểm tra cấu hình AI hoặc thử lại sau.' })}\n\n`);
        }
        finally {
            clearTimeout(timer);
            clearInterval(heartbeat);
            this.active.delete(activeKey);
            res.end();
        }
    }
};
__decorate([
    Public(),
    UseGuards(ChatIdentityGuard),
    Post('stream'),
    HttpCode(200),
    Throttle({ default: { limit: 10, ttl: 60000 } }),
    __param(0, CurrentUser('userId')),
    __param(1, Req()),
    __param(2, Body()),
    __param(3, Res()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, ChatPromptDto, Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "stream", null);
ChatController = ChatController_1 = __decorate([
    Controller('chat'),
    __metadata("design:paramtypes", [ChatService])
], ChatController);
export { ChatController };
//# sourceMappingURL=chat.controller.js.map