import { CommentVisibilityStatus } from '../../questions/schemas/lesson-comment.schema.js';
export declare class UpsertCourseReviewDto {
    rating: number;
    comment?: string;
}
export declare class ListCourseReviewsQueryDto {
    rating?: number;
}
export declare class ReportCourseReviewDto {
    reason: string;
}
export declare class CourseReviewAuthorDto {
    id: string;
    fullName: string;
    avatar: string | null;
}
export declare class CourseReviewItemDto {
    id: string;
    courseId: string;
    author: CourseReviewAuthorDto;
    rating: number;
    comment: string;
    hasComment: boolean;
    createdAt: string;
    updatedAt: string;
    isEdited: boolean;
}
export declare class CourseReviewSummaryDto {
    avgRating: number;
    totalReviews: number;
    distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}
export declare class CourseReviewsListResponseDto {
    summary: CourseReviewSummaryDto;
    items: CourseReviewItemDto[];
}
export declare class MyReviewDetailDto {
    id: string;
    rating: number;
    comment: string;
    hasComment: boolean;
    visibilityStatus: CommentVisibilityStatus;
    moderationNote: string | null;
    createdAt: string;
    updatedAt: string;
}
export declare class MyCourseReviewStateDto {
    canReview: boolean;
    isCourseCompleted: boolean;
    isCommentBanned: boolean;
    commentBannedUntil: string | null;
    myReview: MyReviewDetailDto | null;
    reportedReviewIds: string[];
}
