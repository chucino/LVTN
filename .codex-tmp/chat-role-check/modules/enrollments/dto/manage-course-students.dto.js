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
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { EnrollmentStatus } from '../../../common/constants/learning.enum.js';
export var ManageCourseStudentsStatusFilter;
(function (ManageCourseStudentsStatusFilter) {
    ManageCourseStudentsStatusFilter["ALL"] = "ALL";
    ManageCourseStudentsStatusFilter["LEARNING"] = "LEARNING";
    ManageCourseStudentsStatusFilter["COMPLETED"] = "COMPLETED";
})(ManageCourseStudentsStatusFilter || (ManageCourseStudentsStatusFilter = {}));
export var ManageCourseStudentsSort;
(function (ManageCourseStudentsSort) {
    ManageCourseStudentsSort["NEWEST"] = "NEWEST";
    ManageCourseStudentsSort["OLDEST"] = "OLDEST";
    ManageCourseStudentsSort["PROGRESS_DESC"] = "PROGRESS_DESC";
    ManageCourseStudentsSort["PROGRESS_ASC"] = "PROGRESS_ASC";
})(ManageCourseStudentsSort || (ManageCourseStudentsSort = {}));
export class ManageCourseStudentsQueryDto {
    page = 1;
    limit = 10;
    search;
    status = ManageCourseStudentsStatusFilter.ALL;
    sort = ManageCourseStudentsSort.NEWEST;
}
__decorate([
    ApiPropertyOptional({ example: 1, default: 1 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], ManageCourseStudentsQueryDto.prototype, "page", void 0);
__decorate([
    ApiPropertyOptional({ example: 10, default: 10 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(100),
    __metadata("design:type", Number)
], ManageCourseStudentsQueryDto.prototype, "limit", void 0);
__decorate([
    ApiPropertyOptional({
        description: 'Từ khóa tìm kiếm theo họ tên hoặc email học viên',
        example: 'nguyen',
    }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ManageCourseStudentsQueryDto.prototype, "search", void 0);
__decorate([
    ApiPropertyOptional({
        enum: ManageCourseStudentsStatusFilter,
        default: ManageCourseStudentsStatusFilter.ALL,
        description: 'Lọc theo trạng thái học tập',
    }),
    IsOptional(),
    IsEnum(ManageCourseStudentsStatusFilter),
    __metadata("design:type", String)
], ManageCourseStudentsQueryDto.prototype, "status", void 0);
__decorate([
    ApiPropertyOptional({
        enum: ManageCourseStudentsSort,
        default: ManageCourseStudentsSort.NEWEST,
        description: 'Sắp xếp danh sách',
    }),
    IsOptional(),
    IsEnum(ManageCourseStudentsSort),
    __metadata("design:type", String)
], ManageCourseStudentsQueryDto.prototype, "sort", void 0);
export class ManageStudentProfileDto {
    id;
    fullName;
    email;
    avatar;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe123' }),
    __metadata("design:type", String)
], ManageStudentProfileDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Văn Học Viên' }),
    __metadata("design:type", String)
], ManageStudentProfileDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: 'student@example.com' }),
    __metadata("design:type", String)
], ManageStudentProfileDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], ManageStudentProfileDto.prototype, "avatar", void 0);
export class ManageCourseStudentItemDto {
    enrollmentId;
    student;
    enrolledAt;
    progressPercent;
    status;
    completedAt;
    certificateCode;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe199' }),
    __metadata("design:type", String)
], ManageCourseStudentItemDto.prototype, "enrollmentId", void 0);
__decorate([
    ApiProperty({ type: ManageStudentProfileDto }),
    __metadata("design:type", ManageStudentProfileDto)
], ManageCourseStudentItemDto.prototype, "student", void 0);
__decorate([
    ApiProperty({ format: 'date-time' }),
    __metadata("design:type", String)
], ManageCourseStudentItemDto.prototype, "enrolledAt", void 0);
__decorate([
    ApiProperty({ example: 65 }),
    __metadata("design:type", Number)
], ManageCourseStudentItemDto.prototype, "progressPercent", void 0);
__decorate([
    ApiProperty({ enum: EnrollmentStatus, example: EnrollmentStatus.LEARNING }),
    __metadata("design:type", String)
], ManageCourseStudentItemDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ format: 'date-time', nullable: true, example: null }),
    __metadata("design:type", Object)
], ManageCourseStudentItemDto.prototype, "completedAt", void 0);
__decorate([
    ApiProperty({
        nullable: true,
        example: 'NC-2026-A1B2C3D4',
        description: 'Mã chứng chỉ nếu học viên đã hoàn thành và được cấp',
    }),
    __metadata("design:type", Object)
], ManageCourseStudentItemDto.prototype, "certificateCode", void 0);
export class ManageCourseStudentSummaryDto {
    totalStudents;
    learningStudents;
    completedStudents;
    avgProgress;
}
__decorate([
    ApiProperty({ example: 45, description: 'Tổng số học viên đã đăng ký' }),
    __metadata("design:type", Number)
], ManageCourseStudentSummaryDto.prototype, "totalStudents", void 0);
__decorate([
    ApiProperty({ example: 35, description: 'Số học viên đang học' }),
    __metadata("design:type", Number)
], ManageCourseStudentSummaryDto.prototype, "learningStudents", void 0);
__decorate([
    ApiProperty({ example: 10, description: 'Số học viên đã hoàn thành khóa' }),
    __metadata("design:type", Number)
], ManageCourseStudentSummaryDto.prototype, "completedStudents", void 0);
__decorate([
    ApiProperty({ example: 52.4, description: 'Tiến độ trung bình của lớp (%)' }),
    __metadata("design:type", Number)
], ManageCourseStudentSummaryDto.prototype, "avgProgress", void 0);
export class ManageCourseStudentsCourseInfoDto {
    id;
    title;
    type;
    status;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    __metadata("design:type", String)
], ManageCourseStudentsCourseInfoDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Lập trình NestJS chuyên sâu' }),
    __metadata("design:type", String)
], ManageCourseStudentsCourseInfoDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 'PRO' }),
    __metadata("design:type", String)
], ManageCourseStudentsCourseInfoDto.prototype, "type", void 0);
__decorate([
    ApiProperty({ example: 'APPROVED' }),
    __metadata("design:type", String)
], ManageCourseStudentsCourseInfoDto.prototype, "status", void 0);
export class ManageCourseStudentsResponseDto {
    course;
    summary;
    items;
    total;
    page;
    limit;
    totalPages;
}
__decorate([
    ApiProperty({ type: ManageCourseStudentsCourseInfoDto }),
    __metadata("design:type", ManageCourseStudentsCourseInfoDto)
], ManageCourseStudentsResponseDto.prototype, "course", void 0);
__decorate([
    ApiProperty({ type: ManageCourseStudentSummaryDto }),
    __metadata("design:type", ManageCourseStudentSummaryDto)
], ManageCourseStudentsResponseDto.prototype, "summary", void 0);
__decorate([
    ApiProperty({ type: [ManageCourseStudentItemDto] }),
    __metadata("design:type", Array)
], ManageCourseStudentsResponseDto.prototype, "items", void 0);
__decorate([
    ApiProperty({ example: 45 }),
    __metadata("design:type", Number)
], ManageCourseStudentsResponseDto.prototype, "total", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], ManageCourseStudentsResponseDto.prototype, "page", void 0);
__decorate([
    ApiProperty({ example: 10 }),
    __metadata("design:type", Number)
], ManageCourseStudentsResponseDto.prototype, "limit", void 0);
__decorate([
    ApiProperty({ example: 5 }),
    __metadata("design:type", Number)
], ManageCourseStudentsResponseDto.prototype, "totalPages", void 0);
//# sourceMappingURL=manage-course-students.dto.js.map