var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsIn, IsInt, IsMongoId, IsNumber, IsOptional, IsString, Length, Max, Min, } from 'class-validator';
import { COURSE_LEVELS } from '../../../common/constants/course-level.constant.js';
import { CourseType } from '../../../common/constants/course.enum.js';
export var CourseSort;
(function (CourseSort) {
    CourseSort["NEWEST"] = "newest";
    CourseSort["PRICE_ASC"] = "price_asc";
    CourseSort["PRICE_DESC"] = "price_desc";
    CourseSort["RATING_DESC"] = "rating_desc";
})(CourseSort || (CourseSort = {}));
export class CourseQueryDto {
    keyword;
    type;
    categoryId;
    level;
    minPrice;
    maxPrice;
    minRating;
    sort = CourseSort.NEWEST;
    page = 1;
    limit = 12;
}
__decorate([
    ApiPropertyOptional({ example: 'JavaScript', maxLength: 100 }),
    IsOptional(),
    IsString(),
    Length(1, 100),
    __metadata("design:type", String)
], CourseQueryDto.prototype, "keyword", void 0);
__decorate([
    ApiPropertyOptional({ enum: CourseType }),
    IsOptional(),
    IsEnum(CourseType),
    __metadata("design:type", String)
], CourseQueryDto.prototype, "type", void 0);
__decorate([
    ApiPropertyOptional({ example: '6650c1f6f2f4f6e4c8bfe123' }),
    IsOptional(),
    IsMongoId(),
    __metadata("design:type", String)
], CourseQueryDto.prototype, "categoryId", void 0);
__decorate([
    ApiPropertyOptional({ enum: COURSE_LEVELS }),
    IsOptional(),
    IsIn(COURSE_LEVELS),
    __metadata("design:type", Object)
], CourseQueryDto.prototype, "level", void 0);
__decorate([
    ApiPropertyOptional({ example: 300000, minimum: 0 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CourseQueryDto.prototype, "minPrice", void 0);
__decorate([
    ApiPropertyOptional({ example: 700000, minimum: 0 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CourseQueryDto.prototype, "maxPrice", void 0);
__decorate([
    ApiPropertyOptional({ example: 4.2, minimum: 0, maximum: 5 }),
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    Min(0),
    Max(5),
    __metadata("design:type", Number)
], CourseQueryDto.prototype, "minRating", void 0);
__decorate([
    ApiPropertyOptional({ enum: CourseSort, default: CourseSort.NEWEST }),
    IsOptional(),
    IsEnum(CourseSort),
    __metadata("design:type", Object)
], CourseQueryDto.prototype, "sort", void 0);
__decorate([
    ApiPropertyOptional({ example: 1, minimum: 1, default: 1 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Object)
], CourseQueryDto.prototype, "page", void 0);
__decorate([
    ApiPropertyOptional({ example: 12, minimum: 1, maximum: 50, default: 12 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(50),
    __metadata("design:type", Object)
], CourseQueryDto.prototype, "limit", void 0);
//# sourceMappingURL=course-query.dto.js.map