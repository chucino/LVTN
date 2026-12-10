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
import { IsBoolean, IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { EnrollmentStatus } from '../../../common/constants/learning.enum.js';
export class UpdateLessonProgressDto {
    lastPositionSec;
    watchedSeconds;
    watchedFully;
}
__decorate([
    ApiProperty({
        example: 180,
        description: 'Vị trí đang xem video tính bằng giây (>= 0)',
    }),
    Type(() => Number),
    IsInt({ message: 'lastPositionSec phải là số nguyên' }),
    Min(0, { message: 'lastPositionSec không được nhỏ hơn 0' }),
    __metadata("design:type", Number)
], UpdateLessonProgressDto.prototype, "lastPositionSec", void 0);
__decorate([
    ApiPropertyOptional({
        example: 120,
        description: 'Tổng số giây thực tế học viên đã bật phát video (>= 0)',
    }),
    IsOptional(),
    Type(() => Number),
    IsInt({ message: 'watchedSeconds phải là số nguyên' }),
    Min(0, { message: 'watchedSeconds không được nhỏ hơn 0' }),
    __metadata("design:type", Number)
], UpdateLessonProgressDto.prototype, "watchedSeconds", void 0);
__decorate([
    ApiPropertyOptional({
        example: true,
        description: 'Đánh dấu đã xem đủ thời lượng video bài giảng hay chưa',
    }),
    IsOptional(),
    IsBoolean({ message: 'watchedFully phải là kiểu boolean' }),
    __metadata("design:type", Boolean)
], UpdateLessonProgressDto.prototype, "watchedFully", void 0);
export class MyCoursesQueryDto {
    status;
}
__decorate([
    ApiPropertyOptional({
        enum: EnrollmentStatus,
        description: 'Lọc theo trạng thái học tập: LEARNING hoặc COMPLETED',
    }),
    IsOptional(),
    IsEnum(EnrollmentStatus, {
        message: 'status phải là LEARNING hoặc COMPLETED',
    }),
    __metadata("design:type", String)
], MyCoursesQueryDto.prototype, "status", void 0);
//# sourceMappingURL=update-lesson-progress.dto.js.map