import { Model, Types } from 'mongoose';
import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Course } from '../courses/schemas/course.schema.js';
import { EnrollmentDocument } from '../enrollments/schemas/enrollment.schema.js';
import { ReportDocument } from '../questions/schemas/report.schema.js';
import { UserDocument } from '../users/schemas/user.schema.js';
import { CourseReviewsListResponseDto, CourseReviewSummaryDto, ListCourseReviewsQueryDto, MyCourseReviewStateDto, ReportCourseReviewDto, UpsertCourseReviewDto } from './dto/course-review.dto.js';
import { CourseReviewDocument } from './schemas/course-review.schema.js';
export declare class ReviewsService {
    private readonly reviewModel;
    private readonly courseModel;
    private readonly enrollmentModel;
    private readonly userModel;
    private readonly reportModel;
    constructor(reviewModel: Model<CourseReviewDocument>, courseModel: Model<Course>, enrollmentModel: Model<EnrollmentDocument>, userModel: Model<UserDocument>, reportModel: Model<ReportDocument>);
    listCourseReviews(courseId: string, query: ListCourseReviewsQueryDto): Promise<CourseReviewsListResponseDto>;
    getMyCourseReviewState(user: CurrentUserData, courseId: string): Promise<MyCourseReviewStateDto>;
    upsertMyCourseReview(user: CurrentUserData, courseId: string, dto: UpsertCourseReviewDto): Promise<{
        message: string;
        myReview: NonNullable<MyCourseReviewStateDto['myReview']>;
        summary: CourseReviewSummaryDto;
    }>;
    reportCourseReview(user: CurrentUserData, courseId: string, reviewId: string, dto: ReportCourseReviewDto): Promise<{
        message: string;
        isReportedByMe: boolean;
    }>;
    recalculateCourseRating(courseObjectId: Types.ObjectId): Promise<CourseReviewSummaryDto>;
    private computeSummaryFromVisibleReviews;
}
