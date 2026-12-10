import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { CourseReviewsListResponseDto, ListCourseReviewsQueryDto, MyCourseReviewStateDto, ReportCourseReviewDto, UpsertCourseReviewDto } from './dto/course-review.dto.js';
import { ReviewsService } from './reviews.service.js';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    listCourseReviews(courseId: string, query: ListCourseReviewsQueryDto): Promise<CourseReviewsListResponseDto>;
    getMyCourseReviewState(user: CurrentUserData, courseId: string): Promise<MyCourseReviewStateDto>;
    upsertMyCourseReview(user: CurrentUserData, courseId: string, dto: UpsertCourseReviewDto): Promise<{
        message: string;
        myReview: NonNullable<MyCourseReviewStateDto["myReview"]>;
        summary: import("./dto/course-review.dto.js").CourseReviewSummaryDto;
    }>;
    reportCourseReview(user: CurrentUserData, courseId: string, reviewId: string, dto: ReportCourseReviewDto): Promise<{
        message: string;
        isReportedByMe: boolean;
    }>;
}
