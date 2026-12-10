var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty } from '@nestjs/swagger';
import { COURSE_LEVELS } from '../../../common/constants/course-level.constant.js';
import { CourseType } from '../../../common/constants/course.enum.js';
export class InstructorCourseResponseDto {
    id;
    fullName;
    avatar;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe123' }),
    __metadata("design:type", String)
], InstructorCourseResponseDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Minh An' }),
    __metadata("design:type", String)
], InstructorCourseResponseDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], InstructorCourseResponseDto.prototype, "avatar", void 0);
export class CategoryCourseResponseDto {
    id;
    name;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe124' }),
    __metadata("design:type", String)
], CategoryCourseResponseDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Lập trình Web' }),
    __metadata("design:type", String)
], CategoryCourseResponseDto.prototype, "name", void 0);
export class CourseCardResponseDto {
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
    instructor;
    category;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    __metadata("design:type", String)
], CourseCardResponseDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'HTML và CSS cơ bản' }),
    __metadata("design:type", String)
], CourseCardResponseDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], CourseCardResponseDto.prototype, "thumbnail", void 0);
__decorate([
    ApiProperty({ enum: CourseType, example: CourseType.FREE }),
    __metadata("design:type", String)
], CourseCardResponseDto.prototype, "type", void 0);
__decorate([
    ApiProperty({ enum: COURSE_LEVELS, example: COURSE_LEVELS[0] }),
    __metadata("design:type", Object)
], CourseCardResponseDto.prototype, "level", void 0);
__decorate([
    ApiProperty({ example: 0 }),
    __metadata("design:type", Number)
], CourseCardResponseDto.prototype, "price", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], CourseCardResponseDto.prototype, "discountPrice", void 0);
__decorate([
    ApiProperty({ example: 4.7 }),
    __metadata("design:type", Number)
], CourseCardResponseDto.prototype, "avgRating", void 0);
__decorate([
    ApiProperty({ example: 4 }),
    __metadata("design:type", Number)
], CourseCardResponseDto.prototype, "totalChapters", void 0);
__decorate([
    ApiProperty({ example: 12 }),
    __metadata("design:type", Number)
], CourseCardResponseDto.prototype, "totalLessons", void 0);
__decorate([
    ApiProperty({ example: 5400 }),
    __metadata("design:type", Number)
], CourseCardResponseDto.prototype, "totalDuration", void 0);
__decorate([
    ApiProperty({ type: InstructorCourseResponseDto }),
    __metadata("design:type", InstructorCourseResponseDto)
], CourseCardResponseDto.prototype, "instructor", void 0);
__decorate([
    ApiProperty({ type: CategoryCourseResponseDto }),
    __metadata("design:type", CategoryCourseResponseDto)
], CourseCardResponseDto.prototype, "category", void 0);
export class CourseListResponseDto {
    items;
    total;
    page;
    limit;
    totalPages;
}
__decorate([
    ApiProperty({ type: [CourseCardResponseDto] }),
    __metadata("design:type", Array)
], CourseListResponseDto.prototype, "items", void 0);
__decorate([
    ApiProperty({ example: 8 }),
    __metadata("design:type", Number)
], CourseListResponseDto.prototype, "total", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], CourseListResponseDto.prototype, "page", void 0);
__decorate([
    ApiProperty({ example: 12 }),
    __metadata("design:type", Number)
], CourseListResponseDto.prototype, "limit", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], CourseListResponseDto.prototype, "totalPages", void 0);
export class LessonPublicResponseDto {
    id;
    title;
    order;
    duration;
    hasQuiz;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe126' }),
    __metadata("design:type", String)
], LessonPublicResponseDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: '1.1 Cấu trúc một trang web' }),
    __metadata("design:type", String)
], LessonPublicResponseDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], LessonPublicResponseDto.prototype, "order", void 0);
__decorate([
    ApiProperty({ example: 420 }),
    __metadata("design:type", Number)
], LessonPublicResponseDto.prototype, "duration", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], LessonPublicResponseDto.prototype, "hasQuiz", void 0);
export class ChapterPublicResponseDto {
    id;
    title;
    order;
    lessons;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe127' }),
    __metadata("design:type", String)
], ChapterPublicResponseDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Làm quen web' }),
    __metadata("design:type", String)
], ChapterPublicResponseDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], ChapterPublicResponseDto.prototype, "order", void 0);
__decorate([
    ApiProperty({ type: [LessonPublicResponseDto] }),
    __metadata("design:type", Array)
], ChapterPublicResponseDto.prototype, "lessons", void 0);
export class CourseDetailResponseDto extends CourseCardResponseDto {
    description;
    targetAudience;
    learningOutcomes;
    requirements;
    chapters;
}
__decorate([
    ApiProperty({ example: 'Khóa học dành cho người mới bắt đầu...' }),
    __metadata("design:type", String)
], CourseDetailResponseDto.prototype, "description", void 0);
__decorate([
    ApiProperty({ example: 'Người chưa từng xây dựng giao diện web.' }),
    __metadata("design:type", String)
], CourseDetailResponseDto.prototype, "targetAudience", void 0);
__decorate([
    ApiProperty({
        type: [String],
        example: ['Tạo trang HTML có cấu trúc rõ ràng'],
    }),
    __metadata("design:type", Array)
], CourseDetailResponseDto.prototype, "learningOutcomes", void 0);
__decorate([
    ApiProperty({ example: 'Máy tính có kết nối internet.' }),
    __metadata("design:type", String)
], CourseDetailResponseDto.prototype, "requirements", void 0);
__decorate([
    ApiProperty({ type: [ChapterPublicResponseDto] }),
    __metadata("design:type", Array)
], CourseDetailResponseDto.prototype, "chapters", void 0);
export class CategoryResponseDto {
    id;
    name;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe124' }),
    __metadata("design:type", String)
], CategoryResponseDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Lập trình Web' }),
    __metadata("design:type", String)
], CategoryResponseDto.prototype, "name", void 0);
//# sourceMappingURL=course-response.dto.js.map