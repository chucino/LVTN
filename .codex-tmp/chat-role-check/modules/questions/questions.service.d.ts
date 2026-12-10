import { Model } from 'mongoose';
import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Course } from '../courses/schemas/course.schema.js';
import { EnrollmentDocument } from '../enrollments/schemas/enrollment.schema.js';
import { LessonProgressDocument } from '../enrollments/schemas/lesson-progress.schema.js';
import { CourseReviewDocument } from '../reviews/schemas/course-review.schema.js';
import { RefreshTokenDocument } from '../auth/schemas/refresh-token.schema.js';
import { UserDocument } from '../users/schemas/user.schema.js';
import { CreateLessonCommentDto, LessonCommentItemDto, LessonCommentsResponseDto, ManageReportsQueryDto, ManageReportsResponseDto, NotificationItemDto, ReportLessonCommentDto, ResolveReportDto, ToggleCommentReactionDto } from './dto/lesson-comment.dto.js';
import { LessonCommentDocument } from './schemas/lesson-comment.schema.js';
import { NotificationDocument } from './schemas/notification.schema.js';
import { ReportDocument, ReportStatus } from './schemas/report.schema.js';
export declare const AUTO_ESCALATE_VIOLATION_THRESHOLD = 3;
export declare const HIDDEN_COMMENT_PLACEHOLDER = "B\u00ECnh lu\u1EADn n\u00E0y \u0111\u00E3 b\u1ECB x\u00F3a do vi ph\u1EA1m";
export interface PenaltyDecision {
    level: 1 | 2 | 3 | 4;
    banMs: number | null;
    lockAccount: boolean;
    officialWarning: boolean;
    summary: string;
}
export declare function computePenalty(violationCount: number, severeViolation: boolean): PenaltyDecision;
export declare class QuestionsService {
    private readonly commentModel;
    private readonly reportModel;
    private readonly notificationModel;
    private readonly courseModel;
    private readonly enrollmentModel;
    private readonly lessonProgressModel;
    private readonly userModel;
    private readonly reviewModel?;
    private readonly refreshTokenModel?;
    constructor(commentModel: Model<LessonCommentDocument>, reportModel: Model<ReportDocument>, notificationModel: Model<NotificationDocument>, courseModel: Model<Course>, enrollmentModel: Model<EnrollmentDocument>, lessonProgressModel: Model<LessonProgressDocument>, userModel: Model<UserDocument>, reviewModel?: Model<CourseReviewDocument> | undefined, refreshTokenModel?: Model<RefreshTokenDocument> | undefined);
    private verifyLessonDiscussionAccess;
    private buildReactionSummary;
    private mapCommentToDto;
    listLessonComments(user: CurrentUserData, courseId: string, lessonId: string): Promise<LessonCommentsResponseDto>;
    createLessonComment(user: CurrentUserData, courseId: string, lessonId: string, dto: CreateLessonCommentDto): Promise<LessonCommentItemDto>;
    toggleCommentReaction(user: CurrentUserData, courseId: string, lessonId: string, commentId: string, dto: ToggleCommentReactionDto): Promise<LessonCommentItemDto>;
    reportComment(user: CurrentUserData, courseId: string, lessonId: string, commentId: string, dto: ReportLessonCommentDto): Promise<{
        message: string;
        isReportedByMe: boolean;
        reportsCount: number;
    }>;
    deleteComment(user: CurrentUserData, courseId: string, lessonId: string, commentId: string): Promise<{
        deletedId: string;
        deletedCount: number;
    }>;
    listManageReports(user: CurrentUserData, query: ManageReportsQueryDto): Promise<ManageReportsResponseDto>;
    resolveReport(user: CurrentUserData, reportId: string, dto: ResolveReportDto): Promise<{
        message: string;
        status: ReportStatus;
    }>;
    listMyNotifications(user: CurrentUserData): Promise<{
        unreadCount: number;
        items: NotificationItemDto[];
    }>;
    markAllNotificationsRead(user: CurrentUserData): Promise<{
        updatedCount: number;
    }>;
}
