import type { Connection } from 'mongoose';
import { type ChatActor } from './chat.access.js';
import type { CourseView, Evidence } from './chat.policy.js';
import type { CourseStatus } from '../../common/constants/course.enum.js';
export declare class ChatStaffService {
    private readonly db;
    constructor(db: Connection);
    read(actor: ChatActor, kind: string, query: string, courseIds?: string[], excludeIds?: string[], options?: {
        view?: CourseView;
        courseType?: 'ANY' | 'FREE' | 'PRO';
        courseStatus?: CourseStatus;
    }): Promise<Evidence[]>;
}
