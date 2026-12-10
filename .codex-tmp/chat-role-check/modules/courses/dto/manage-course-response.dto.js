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
import { CourseStatus, CourseType } from '../../../common/constants/course.enum.js';
export class ManageInstructorDto {
    id;
    fullName;
    avatar;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe123' }),
    __metadata("design:type", String)
], ManageInstructorDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Minh An' }),
    __metadata("design:type", String)
], ManageInstructorDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageInstructorDto.prototype, "avatar", void 0);
export class ManageCategoryDto {
    id;
    name;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe124' }),
    __metadata("design:type", String)
], ManageCategoryDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Lập trình Web' }),
    __metadata("design:type", String)
], ManageCategoryDto.prototype, "name", void 0);
export class ManageCoursePermissionsDto {
    canEditInfo;
    canEdit;
    canSubmit;
    canWithdraw;
    canDelete;
    canApprove;
    canReject;
    canHide;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ManageCoursePermissionsDto.prototype, "canEditInfo", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ManageCoursePermissionsDto.prototype, "canEdit", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ManageCoursePermissionsDto.prototype, "canSubmit", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ManageCoursePermissionsDto.prototype, "canWithdraw", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ManageCoursePermissionsDto.prototype, "canDelete", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ManageCoursePermissionsDto.prototype, "canApprove", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ManageCoursePermissionsDto.prototype, "canReject", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ManageCoursePermissionsDto.prototype, "canHide", void 0);
export class ManageCourseItemDto {
    id;
    title;
    thumbnail;
    type;
    level;
    price;
    discountPrice;
    avgRating;
    totalChapters;
    totalLessons;
    totalDuration;
    totalStudents;
    instructor;
    category;
    status;
    rejectReason;
    createdAt;
    updatedAt;
    permissions;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    __metadata("design:type", String)
], ManageCourseItemDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'REST API với NestJS' }),
    __metadata("design:type", String)
], ManageCourseItemDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageCourseItemDto.prototype, "thumbnail", void 0);
__decorate([
    ApiProperty({ enum: CourseType, example: CourseType.PRO }),
    __metadata("design:type", String)
], ManageCourseItemDto.prototype, "type", void 0);
__decorate([
    ApiProperty({ example: 'Có cơ bản' }),
    __metadata("design:type", String)
], ManageCourseItemDto.prototype, "level", void 0);
__decorate([
    ApiProperty({ example: 699000 }),
    __metadata("design:type", Number)
], ManageCourseItemDto.prototype, "price", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageCourseItemDto.prototype, "discountPrice", void 0);
__decorate([
    ApiProperty({ example: 4.8 }),
    __metadata("design:type", Number)
], ManageCourseItemDto.prototype, "avgRating", void 0);
__decorate([
    ApiProperty({ example: 4 }),
    __metadata("design:type", Number)
], ManageCourseItemDto.prototype, "totalChapters", void 0);
__decorate([
    ApiProperty({ example: 12 }),
    __metadata("design:type", Number)
], ManageCourseItemDto.prototype, "totalLessons", void 0);
__decorate([
    ApiProperty({ example: 5400 }),
    __metadata("design:type", Number)
], ManageCourseItemDto.prototype, "totalDuration", void 0);
__decorate([
    ApiProperty({ example: 42, description: 'Tổng số học viên đã đăng ký khóa học' }),
    __metadata("design:type", Number)
], ManageCourseItemDto.prototype, "totalStudents", void 0);
__decorate([
    ApiProperty({ type: ManageInstructorDto }),
    __metadata("design:type", ManageInstructorDto)
], ManageCourseItemDto.prototype, "instructor", void 0);
__decorate([
    ApiProperty({ type: ManageCategoryDto }),
    __metadata("design:type", ManageCategoryDto)
], ManageCourseItemDto.prototype, "category", void 0);
__decorate([
    ApiProperty({ enum: CourseStatus, example: CourseStatus.DRAFT }),
    __metadata("design:type", String)
], ManageCourseItemDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageCourseItemDto.prototype, "rejectReason", void 0);
__decorate([
    ApiProperty({ format: 'date-time' }),
    __metadata("design:type", String)
], ManageCourseItemDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ format: 'date-time' }),
    __metadata("design:type", String)
], ManageCourseItemDto.prototype, "updatedAt", void 0);
__decorate([
    ApiProperty({ type: ManageCoursePermissionsDto }),
    __metadata("design:type", ManageCoursePermissionsDto)
], ManageCourseItemDto.prototype, "permissions", void 0);
export class ManageReadinessDto {
    ready;
    issues;
    warnings;
}
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], ManageReadinessDto.prototype, "ready", void 0);
__decorate([
    ApiProperty({ type: [String], example: ['Chương 2 chưa có bài giảng'] }),
    __metadata("design:type", Array)
], ManageReadinessDto.prototype, "issues", void 0);
__decorate([
    ApiProperty({ type: [String], example: [] }),
    __metadata("design:type", Array)
], ManageReadinessDto.prototype, "warnings", void 0);
export class ManageQuizQuestionDto {
    id;
    content;
    options;
    correctOption;
    explanation;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe128' }),
    __metadata("design:type", String)
], ManageQuizQuestionDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'NestJS module dùng để làm gì?' }),
    __metadata("design:type", String)
], ManageQuizQuestionDto.prototype, "content", void 0);
__decorate([
    ApiProperty({ type: [String], example: ['Đóng gói chức năng', 'Hiển thị giao diện'] }),
    __metadata("design:type", Array)
], ManageQuizQuestionDto.prototype, "options", void 0);
__decorate([
    ApiProperty({
        example: 0,
        minimum: 0,
        description: 'Chỉ số đáp án đúng, bắt đầu từ 0 (0-based).',
    }),
    __metadata("design:type", Number)
], ManageQuizQuestionDto.prototype, "correctOption", void 0);
__decorate([
    ApiProperty({ example: 'Module gom controller, provider và dependency.' }),
    __metadata("design:type", String)
], ManageQuizQuestionDto.prototype, "explanation", void 0);
export class ManageLessonDto {
    id;
    title;
    order;
    videoUrl;
    duration;
    content;
    fileUrl;
    fileName;
    note;
    summary;
    hasQuiz;
    quizQuestions;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe129' }),
    __metadata("design:type", String)
], ManageLessonDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: '1.1 Tạo module đầu tiên' }),
    __metadata("design:type", String)
], ManageLessonDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], ManageLessonDto.prototype, "order", void 0);
__decorate([
    ApiProperty({ example: 'https://example.com/lesson.mp4' }),
    __metadata("design:type", String)
], ManageLessonDto.prototype, "videoUrl", void 0);
__decorate([
    ApiProperty({ example: 420 }),
    __metadata("design:type", Number)
], ManageLessonDto.prototype, "duration", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageLessonDto.prototype, "content", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageLessonDto.prototype, "fileUrl", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageLessonDto.prototype, "fileName", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageLessonDto.prototype, "note", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageLessonDto.prototype, "summary", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], ManageLessonDto.prototype, "hasQuiz", void 0);
__decorate([
    ApiProperty({ type: [ManageQuizQuestionDto] }),
    __metadata("design:type", Array)
], ManageLessonDto.prototype, "quizQuestions", void 0);
export class ManageChapterDto {
    id;
    title;
    order;
    lessons;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe130' }),
    __metadata("design:type", String)
], ManageChapterDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Cấu trúc ứng dụng NestJS' }),
    __metadata("design:type", String)
], ManageChapterDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], ManageChapterDto.prototype, "order", void 0);
__decorate([
    ApiProperty({ type: [ManageLessonDto] }),
    __metadata("design:type", Array)
], ManageChapterDto.prototype, "lessons", void 0);
export class ManageCourseDetailDto extends ManageCourseItemDto {
    description;
    targetAudience;
    learningOutcomes;
    requirements;
    readiness;
    chapters;
}
__decorate([
    ApiProperty({ example: 'Xây dựng API bằng NestJS và TypeScript.' }),
    __metadata("design:type", String)
], ManageCourseDetailDto.prototype, "description", void 0);
__decorate([
    ApiProperty({ example: 'Người đã có kiến thức TypeScript cơ bản.' }),
    __metadata("design:type", String)
], ManageCourseDetailDto.prototype, "targetAudience", void 0);
__decorate([
    ApiProperty({ type: [String], example: ['Tạo REST API có xác thực'] }),
    __metadata("design:type", Array)
], ManageCourseDetailDto.prototype, "learningOutcomes", void 0);
__decorate([
    ApiProperty({ example: 'Đã cài Node.js và hiểu TypeScript.' }),
    __metadata("design:type", String)
], ManageCourseDetailDto.prototype, "requirements", void 0);
__decorate([
    ApiProperty({ type: ManageReadinessDto }),
    __metadata("design:type", ManageReadinessDto)
], ManageCourseDetailDto.prototype, "readiness", void 0);
__decorate([
    ApiProperty({ type: [ManageChapterDto] }),
    __metadata("design:type", Array)
], ManageCourseDetailDto.prototype, "chapters", void 0);
export class ManageCourseListDto {
    items;
    total;
    page;
    limit;
    totalPages;
}
__decorate([
    ApiProperty({ type: [ManageCourseItemDto] }),
    __metadata("design:type", Array)
], ManageCourseListDto.prototype, "items", void 0);
__decorate([
    ApiProperty({ example: 21 }),
    __metadata("design:type", Number)
], ManageCourseListDto.prototype, "total", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], ManageCourseListDto.prototype, "page", void 0);
__decorate([
    ApiProperty({ example: 12 }),
    __metadata("design:type", Number)
], ManageCourseListDto.prototype, "limit", void 0);
__decorate([
    ApiProperty({ example: 2 }),
    __metadata("design:type", Number)
], ManageCourseListDto.prototype, "totalPages", void 0);
export class ManageInstructorOptionDto {
    id;
    fullName;
    email;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe123' }),
    __metadata("design:type", String)
], ManageInstructorOptionDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Minh An' }),
    __metadata("design:type", String)
], ManageInstructorOptionDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: 'an@example.com' }),
    __metadata("design:type", String)
], ManageInstructorOptionDto.prototype, "email", void 0);
//# sourceMappingURL=manage-course-response.dto.js.map