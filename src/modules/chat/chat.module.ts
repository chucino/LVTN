import { ChatContextService } from './chat.context.js';
import { ChatProvider } from './chat.provider.js';
import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { ChatReadService } from './chat.read.service.js';
@Module({
  controllers: [ChatController],
  providers: [ChatContextService, ChatService, ChatReadService, ChatProvider],
})
export class ChatModule {}
