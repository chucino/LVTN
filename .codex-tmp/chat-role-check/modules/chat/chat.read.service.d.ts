import { ChatStaffService } from './chat.staff.service.js';
import type { Connection } from 'mongoose';
import { type CourseView, type Evidence } from './chat.policy.js';
import type { CourseStatus } from '../../common/constants/course.enum.js';
export declare class ChatReadService {
    private readonly db;
    private readonly staff?;
    constructor(db: Connection, staff?: ChatStaffService | undefined);
    actor(userId: string | undefined): Promise<import("mongodb").WithId<import("mongoose").AnyObject> | undefined>;
    hasEnrollment(userId: string): Promise<boolean>;
    read(userId: string | undefined, kind: string, query: string, lessonId?: string, options?: {
        excludeIds?: string[];
        courseIds?: string[];
        courseType?: 'ANY' | 'FREE' | 'PRO';
        instructorName?: string;
        courseStatus?: CourseStatus;
        view?: CourseView;
    }): Promise<Evidence[]>;
}
