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
import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
let ChatContextService = class ChatContextService {
    db;
    constructor(db) {
        this.db = db;
    }
    async onModuleInit() {
        await this.db
            .collection('chat_contexts')
            .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: 'chat_context_expiry' });
    }
    async load(userId, conversationId) {
        if (!conversationId)
            return undefined;
        return ((await this.db.collection('chat_contexts').findOne({
            _id: `${userId}:${conversationId}`,
            expiresAt: { $gt: new Date() },
        })) ?? undefined);
    }
    async save(userId, conversationId, context) {
        if (!conversationId)
            return;
        await this.db
            .collection('chat_contexts')
            .updateOne({ _id: `${userId}:${conversationId}` }, { $set: { ...context, expiresAt: new Date(Date.now() + 86400000) } }, { upsert: true });
    }
};
ChatContextService = __decorate([
    Injectable(),
    __param(0, InjectConnection()),
    __metadata("design:paramtypes", [Function])
], ChatContextService);
export { ChatContextService };
//# sourceMappingURL=chat.context.js.map