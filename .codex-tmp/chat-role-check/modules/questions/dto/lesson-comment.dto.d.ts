import { Role } from '../../../common/constants/roles.enum.js';
import { CommentReactionType, CommentVisibilityStatus } from '../schemas/lesson-comment.schema.js';
import { ReportActionType, ReportStatus, ReportTargetType } from '../schemas/report.schema.js';
export declare class CreateLessonCommentDto {
    content: string;
    parentId?: string;
    replyToUserId?: string;
}
export declare class ToggleCommentReactionDto {
    type: CommentReactionType;
}
export declare class ReportLessonCommentDto {
    reason: string;
}
export declare class ResolveReportDto {
    action: ReportActionType;
    note?: string;
    severeViolation?: boolean;
}
export declare class ManageReportsQueryDto {
    courseId?: string;
    status?: string;
}
export declare class CommentAuthorDto {
    id: string;
    fullName: string;
    avatar: string | null;
    role: Role;
    isCourseAuthor?: boolean;
}
export declare class CommentReplyToUserDto {
    userId: string;
    fullName: string;
}
export declare class CommentReactionSummaryItemDto {
    type: CommentReactionType;
    count: number;
}
export declare class LessonCommentItemDto {
    id: string;
    courseId: string;
    lessonId: string;
    parentId: string | null;
    replyToUser: CommentReplyToUserDto | null;
    author: CommentAuthorDto;
    content: string;
    visibilityStatus: CommentVisibilityStatus;
    totalReactions: number;
    reactionSummary: CommentReactionSummaryItemDto[];
    myReaction: CommentReactionType | null;
    isReportedByMe: boolean;
    reportsCount: number;
    canDelete: boolean;
    createdAt: string;
    replies: LessonCommentItemDto[];
}
export declare class LessonCommentsResponseDto {
    courseId: string;
    lessonId: string;
    totalComments: number;
    totalRootComments: number;
    myCommentBannedUntil: string | null;
    items: LessonCommentItemDto[];
}
export declare class ViolationHistoryItemDto {
    reason: string;
    actionTaken: string;
    penaltySummary: string;
    resolvedAt: string;
}
export declare class ReportQueueItemDto {
    id: string;
    targetType: ReportTargetType;
    targetId: string;
    courseId: string;
    courseTitle: string;
    lessonId: string;
    lessonTitle: string;
    reporter: CommentAuthorDto;
    targetAuthor: CommentAuthorDto;
    targetAuthorViolationCount: number;
    targetAuthorCommentBannedUntil: string | null;
    targetAuthorStatus: string;
    duplicateReportCount: number;
    targetAuthorViolationHistory: ViolationHistoryItemDto[];
    commentContent: string;
    commentVisibilityStatus: CommentVisibilityStatus;
    reason: string;
    status: ReportStatus;
    escalatedToAdmin: boolean;
    actionTaken: ReportActionType | null;
    moderationNote: string | null;
    resolvedBy: CommentAuthorDto | null;
    resolvedAt: string | null;
    createdAt: string;
}
export declare class ManageReportsResponseDto {
    items: ReportQueueItemDto[];
    summary: {
        total: number;
        pending: number;
        resolved: number;
        dismissed: number;
    };
    courses: Array<{
        id: string;
        title: string;
    }>;
}
export declare class NotificationItemDto {
    id: string;
    type: string;
    title: string;
    message: string;
    courseId: string | null;
    lessonId: string | null;
    isRead: boolean;
    createdAt: string;
}
