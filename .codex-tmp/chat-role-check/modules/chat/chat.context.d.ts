import type { Connection } from 'mongoose';
import type { CourseStatus } from '../../common/constants/course.enum.js';
type CourseRef = {
    id: string;
    title: string;
    instructorName?: string;
};
export interface ChatContext {
    _id: string;
    kind: string;
    query: string;
    refs: CourseRef[];
    seenIds: string[];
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
export declare class ChatContextService {
    private readonly db;
    constructor(db: Connection);
    onModuleInit(): Promise<void>;
    load(userId: string, conversationId?: string): Promise<ChatContext | undefined>;
    save(userId: string, conversationId: string | undefined, context: Omit<ChatContext, '_id' | 'expiresAt'>): Promise<void>;
}
export {};
