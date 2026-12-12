import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import type { CourseStatus } from '../../common/constants/course.enum.js';

export type CourseRef = { id: string; title: string; instructorName?: string };
export type ChatTurn = { role: 'user' | 'assistant'; text: string };

export interface ChatContext {
  _id: string;
  kind: string;
  query: string;
  refs: CourseRef[];
  seenIds: string[];
  turns?: ChatTurn[];
  lastFilters?: Record<string, unknown>;
  listing?: {
    kind: string;
    query: string;
    seenIds: string[];
    refs?: CourseRef[];
    courseType?: 'ANY' | 'FREE' | 'PRO';
    courseStatus?: CourseStatus;
    courseIds?: string[];
    instructorName?: string;
  };
  expiresAt: Date;
}

@Injectable()
export class ChatContextService {
  constructor(@InjectConnection() private readonly db: Connection) {}

  async onModuleInit() {
    await this.db
      .collection('chat_contexts')
      .createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: 'chat_context_expiry' },
      );
  }

  async load(
    userId: string,
    conversationId?: string,
  ): Promise<ChatContext | undefined> {
    if (!conversationId) return undefined;
    return (
      (await this.db.collection<ChatContext>('chat_contexts').findOne({
        _id: `${userId}:${conversationId}`,
        expiresAt: { $gt: new Date() },
      })) ?? undefined
    );
  }

  async save(
    userId: string,
    conversationId: string | undefined,
    context: Omit<ChatContext, '_id' | 'expiresAt'>,
  ) {
    if (!conversationId) return;
    await this.db
      .collection<ChatContext>('chat_contexts')
      .updateOne(
        { _id: `${userId}:${conversationId}` },
        { $set: { ...context, expiresAt: new Date(Date.now() + 86400000) } },
        { upsert: true },
      );
  }
}
