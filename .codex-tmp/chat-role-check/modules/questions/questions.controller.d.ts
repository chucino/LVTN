import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { CreateLessonCommentDto, LessonCommentItemDto, LessonCommentsResponseDto, ManageReportsQueryDto, ManageReportsResponseDto, NotificationItemDto, ReportLessonCommentDto, ResolveReportDto, ToggleCommentReactionDto } from './dto/lesson-comment.dto.js';
import { QuestionsService } from './questions.service.js';
import { ReportStatus } from './schemas/report.schema.js';
export declare class QuestionsController {
    private readonly questionsService;
    constructor(questionsService: QuestionsService);
    listLessonComments(courseId: string, lessonId: string, user: CurrentUserData): Promise<LessonCommentsResponseDto>;
    createLessonComment(courseId: string, lessonId: string, dto: CreateLessonCommentDto, user: CurrentUserData): Promise<LessonCommentItemDto>;
    toggleCommentReaction(courseId: string, lessonId: string, commentId: string, dto: ToggleCommentReactionDto, user: CurrentUserData): Promise<LessonCommentItemDto>;
    reportComment(courseId: string, lessonId: string, commentId: string, dto: ReportLessonCommentDto, user: CurrentUserData): Promise<{
        message: string;
        isReportedByMe: boolean;
        reportsCount: number;
    }>;
    deleteComment(courseId: string, lessonId: string, commentId: string, user: CurrentUserData): Promise<{
        deletedId: string;
        deletedCount: number;
    }>;
}
export declare class ManageReportsController {
    private readonly questionsService;
    constructor(questionsService: QuestionsService);
    listManageReports(query: ManageReportsQueryDto, user: CurrentUserData): Promise<ManageReportsResponseDto>;
    resolveReport(reportId: string, dto: ResolveReportDto, user: CurrentUserData): Promise<{
        message: string;
        status: ReportStatus;
    }>;
}
export declare class NotificationsController {
    private readonly questionsService;
    constructor(questionsService: QuestionsService);
    listMyNotifications(user: CurrentUserData): Promise<{
        unreadCount: number;
        items: NotificationItemDto[];
    }>;
    markAllNotificationsRead(user: CurrentUserData): Promise<{
        updatedCount: number;
    }>;
}
