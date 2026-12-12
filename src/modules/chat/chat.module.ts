import { ChatIdentityGuard } from './chat.identity.guard.js';
import { ChatStaffService } from './chat.staff.service.js';
import { ChatContextService } from './chat.context.js';
import { ChatProvider } from './chat.provider.js';
import { ChatToolsService } from './chat.tools.service.js';
import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { ChatReadService } from './chat.read.service.js';

@Module({
  controllers: [ChatController],
  providers: [
    ChatIdentityGuard,
    ChatStaffService,
    ChatContextService,
    ChatToolsService,
    ChatService,
    ChatReadService,
    ChatProvider,
  ],
})
export class ChatModule {}
