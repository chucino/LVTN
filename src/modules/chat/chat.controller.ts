import { Public } from '../../common/decorators/public.decorator.js';
import { ChatIdentityGuard, type ChatRequest } from './chat.identity.guard.js';
import {
  Body,
  Req,
  UseGuards,
  Controller,
  Post,
  Res,
  HttpException,
  Logger,
  HttpCode,
} from '@nestjs/common';
import { IsString, Length, IsOptional, IsUUID } from 'class-validator';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ChatService } from './chat.service.js';
class ChatPromptDto {
  @IsString() @Length(1, 1500) prompt!: string;
  @IsOptional() @IsUUID() conversationId?: string;
}
@Controller('chat')
export class ChatController {
  private readonly logger = new Logger(ChatController.name);
  private readonly active = new Set<string>();
  constructor(private readonly chat: ChatService) {}
  @Public()
  @UseGuards(ChatIdentityGuard)
  @Post('stream')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async stream(
    @CurrentUser('userId') userId: string | undefined,
    @Req() req: ChatRequest,
    @Body() body: ChatPromptDto,
    @Res() res: Response,
  ) {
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
    const emit = (event: string, data: unknown) => {
      if (!res.destroyed && !abort.signal.aborted)
        res.write(
          `id: ${runId}:${++sequence}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
        );
    };
    const heartbeat = setInterval(() => {
      if (!res.destroyed) res.write(': ping\n\n');
    }, 15000);
    try {
      emit('run.started', { runId });
      await this.chat.run(
        userId,
        body.prompt,
        emit,
        abort.signal,
        body.conversationId,
        req.chatOwner,
      );
      emit('run.completed', { runId });
    } catch (error) {
      // Log only a safe category/status and run ID, never provider bodies, prompts or keys.
      const status =
        error instanceof HttpException
          ? error.getStatus()
          : Number((error as { status?: number } | null)?.status) || 500;
      this.logger.warn(
        `Chat run ${runId} failed; status=${status}; cancelled=${abort.signal.aborted}`,
      );
      if (!res.destroyed)
        res.write(
          `event: run.failed\ndata: ${JSON.stringify({ message: 'Không thể xử lý yêu cầu. Kiểm tra cấu hình AI hoặc thử lại sau.' })}\n\n`,
        );
    } finally {
      clearTimeout(timer);
      clearInterval(heartbeat);
      this.active.delete(activeKey);
      res.end();
    }
  }
}
