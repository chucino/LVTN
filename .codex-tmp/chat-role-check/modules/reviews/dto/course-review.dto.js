var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, MinLength, } from 'class-validator';
import { CommentVisibilityStatus } from '../../questions/schemas/lesson-comment.schema.js';
export class UpsertCourseReviewDto {
    rating;
    comment;
}
__decorate([
    ApiProperty({
        example: 5,
        description: 'Số sao đánh giá từ 1 đến 5',
    }),
    Type(() => Number),
    IsInt({ message: 'Số sao đánh giá phải là số nguyên từ 1 đến 5' }),
    Min(1, { message: 'Số sao đánh giá tối thiểu là 1' }),
    Max(5, { message: 'Số sao đánh giá tối đa là 5' }),
    __metadata("design:type", Number)
], UpsertCourseReviewDto.prototype, "rating", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'Khóa học giải thích rất chi tiết và dễ hiểu!',
        description: 'Nhận xét đánh giá về khóa học (không bắt buộc, tối đa 2000 ký tự)',
    }),
    IsOptional(),
    IsString({ message: 'Nội dung nhận xét phải là chuỗi ký tự' }),
    MaxLength(2000, { message: 'Nhận xét không được vượt quá 2000 ký tự' }),
    __metadata("design:type", String)
], UpsertCourseReviewDto.prototype, "comment", void 0);
export class ListCourseReviewsQueryDto {
    rating;
}
__decorate([
    ApiPropertyOptional({
        example: 5,
        description: 'Lọc theo số sao cụ thể (1 đến 5)',
    }),
    IsOptional(),
    Type(() => Number),
    IsInt({ message: 'Bộ lọc số sao phải là số nguyên từ 1 đến 5' }),
    Min(1, { message: 'Bộ lọc số sao tối thiểu là 1' }),
    Max(5, { message: 'Bộ lọc số sao tối đa là 5' }),
    __metadata("design:type", Number)
], ListCourseReviewsQueryDto.prototype, "rating", void 0);
export class ReportCourseReviewDto {
    reason;
}
__decorate([
    ApiProperty({
        example: 'Nội dung nhận xét chứa từ ngữ xúc phạm hoặc spam quảng cáo',
        description: 'Lý do báo cáo đánh giá vi phạm (3 - 500 ký tự)',
    }),
    IsString({ message: 'Lý do báo cáo phải là chuỗi ký tự' }),
    IsNotEmpty({ message: 'Vui lòng nhập lý do báo cáo vi phạm' }),
    MinLength(3, { message: 'Lý do báo cáo phải có ít nhất 3 ký tự' }),
    MaxLength(500, { message: 'Lý do báo cáo không vượt quá 500 ký tự' }),
    __metadata("design:type", String)
], ReportCourseReviewDto.prototype, "reason", void 0);
export class CourseReviewAuthorDto {
    id;
    fullName;
    avatar;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe001' }),
    __metadata("design:type", String)
], CourseReviewAuthorDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Học Viên' }),
    __metadata("design:type", String)
], CourseReviewAuthorDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], CourseReviewAuthorDto.prototype, "avatar", void 0);
export class CourseReviewItemDto {
    id;
    courseId;
    author;
    rating;
    comment;
    hasComment;
    createdAt;
    updatedAt;
    isEdited;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe801' }),
    __metadata("design:type", String)
], CourseReviewItemDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe100' }),
    __metadata("design:type", String)
], CourseReviewItemDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty({ type: CourseReviewAuthorDto }),
    __metadata("design:type", CourseReviewAuthorDto)
], CourseReviewItemDto.prototype, "author", void 0);
__decorate([
    ApiProperty({ example: 5 }),
    __metadata("design:type", Number)
], CourseReviewItemDto.prototype, "rating", void 0);
__decorate([
    ApiProperty({ example: 'Khóa học rất thực tế và dễ áp dụng.' }),
    __metadata("design:type", String)
], CourseReviewItemDto.prototype, "comment", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], CourseReviewItemDto.prototype, "hasComment", void 0);
__decorate([
    ApiProperty({ example: '2026-11-15T01:00:00.000Z' }),
    __metadata("design:type", String)
], CourseReviewItemDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ example: '2026-11-15T01:00:00.000Z' }),
    __metadata("design:type", String)
], CourseReviewItemDto.prototype, "updatedAt", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], CourseReviewItemDto.prototype, "isEdited", void 0);
export class CourseReviewSummaryDto {
    avgRating;
    totalReviews;
    distribution;
}
__decorate([
    ApiProperty({ example: 4.8 }),
    __metadata("design:type", Number)
], CourseReviewSummaryDto.prototype, "avgRating", void 0);
__decorate([
    ApiProperty({ example: 12 }),
    __metadata("design:type", Number)
], CourseReviewSummaryDto.prototype, "totalReviews", void 0);
__decorate([
    ApiProperty({
        example: { 1: 0, 2: 0, 3: 1, 4: 2, 5: 9 },
    }),
    __metadata("design:type", Object)
], CourseReviewSummaryDto.prototype, "distribution", void 0);
export class CourseReviewsListResponseDto {
    summary;
    items;
}
__decorate([
    ApiProperty({ type: CourseReviewSummaryDto }),
    __metadata("design:type", CourseReviewSummaryDto)
], CourseReviewsListResponseDto.prototype, "summary", void 0);
__decorate([
    ApiProperty({ type: [CourseReviewItemDto] }),
    __metadata("design:type", Array)
], CourseReviewsListResponseDto.prototype, "items", void 0);
export class MyReviewDetailDto {
    id;
    rating;
    comment;
    hasComment;
    visibilityStatus;
    moderationNote;
    createdAt;
    updatedAt;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe801' }),
    __metadata("design:type", String)
], MyReviewDetailDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 5 }),
    __metadata("design:type", Number)
], MyReviewDetailDto.prototype, "rating", void 0);
__decorate([
    ApiProperty({ example: 'Khóa học rất bổ ích!' }),
    __metadata("design:type", String)
], MyReviewDetailDto.prototype, "comment", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], MyReviewDetailDto.prototype, "hasComment", void 0);
__decorate([
    ApiProperty({ enum: CommentVisibilityStatus }),
    __metadata("design:type", String)
], MyReviewDetailDto.prototype, "visibilityStatus", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], MyReviewDetailDto.prototype, "moderationNote", void 0);
__decorate([
    ApiProperty({ example: '2026-11-15T01:00:00.000Z' }),
    __metadata("design:type", String)
], MyReviewDetailDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ example: '2026-11-15T01:00:00.000Z' }),
    __metadata("design:type", String)
], MyReviewDetailDto.prototype, "updatedAt", void 0);
export class MyCourseReviewStateDto {
    canReview;
    isCourseCompleted;
    isCommentBanned;
    commentBannedUntil;
    myReview;
    reportedReviewIds;
}
__decorate([
    ApiProperty({
        example: true,
        description: 'True khi học viên đã hoàn thành 100% khóa học hoặc đã từng gửi đánh giá cho khóa học này',
    }),
    __metadata("design:type", Boolean)
], MyCourseReviewStateDto.prototype, "canReview", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], MyCourseReviewStateDto.prototype, "isCourseCompleted", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], MyCourseReviewStateDto.prototype, "isCommentBanned", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], MyCourseReviewStateDto.prototype, "commentBannedUntil", void 0);
__decorate([
    ApiProperty({ type: MyReviewDetailDto, nullable: true }),
    __metadata("design:type", Object)
], MyCourseReviewStateDto.prototype, "myReview", void 0);
__decorate([
    ApiProperty({ type: [String], example: [] }),
    __metadata("design:type", Array)
], MyCourseReviewStateDto.prototype, "reportedReviewIds", void 0);
//# sourceMappingURL=course-review.dto.js.map