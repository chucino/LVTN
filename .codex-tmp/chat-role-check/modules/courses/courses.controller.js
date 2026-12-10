var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiExtraModels, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags, getSchemaPath, } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator.js';
import { CourseQueryDto, CourseSort } from './dto/course-query.dto.js';
import { CategoryResponseDto, CourseCardResponseDto, CourseDetailResponseDto, CourseListResponseDto, } from './dto/course-response.dto.js';
import { FeaturedQueryDto } from './dto/featured-query.dto.js';
import { CoursesService } from './courses.service.js';
import { COURSE_LEVELS } from '../../common/constants/course-level.constant.js';
import { CourseType } from '../../common/constants/course.enum.js';
function responseEnvelope(data) {
    return {
        type: 'object',
        properties: {
            success: { type: 'boolean', example: true },
            statusCode: { type: 'number', example: 200 },
            data,
            timestamp: {
                type: 'string',
                format: 'date-time',
                example: '2026-10-26T00:00:00.000Z',
            },
        },
    };
}
let CoursesController = class CoursesController {
    coursesService;
    constructor(coursesService) {
        this.coursesService = coursesService;
    }
    getCategories() {
        return this.coursesService.getCategories();
    }
    getCourses(query) {
        return this.coursesService.getCourses(query);
    }
    getFeaturedCourses(query) {
        return this.coursesService.getFeaturedCourses(query);
    }
    getCourseById(id) {
        return this.coursesService.getCourseById(id);
    }
};
__decorate([
    Get('categories'),
    ApiOperation({ summary: 'Lấy danh sách danh mục khóa học' }),
    ApiResponse({
        status: 200,
        schema: responseEnvelope({
            type: 'array',
            items: { $ref: getSchemaPath(CategoryResponseDto) },
        }),
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getCategories", null);
__decorate([
    Get('courses'),
    ApiOperation({ summary: 'Tìm kiếm, lọc và phân trang khóa học đã duyệt' }),
    ApiQuery({
        name: 'keyword',
        required: false,
        type: String,
        description: 'Tìm theo tên khóa, không phân biệt hoa thường',
    }),
    ApiQuery({ name: 'type', required: false, enum: CourseType }),
    ApiQuery({
        name: 'categoryId',
        required: false,
        type: String,
        description: 'Mongo ObjectId của danh mục',
    }),
    ApiQuery({
        name: 'level',
        required: false,
        enum: COURSE_LEVELS,
        description: 'Người mới bắt đầu | Có cơ bản | Chuyên nghiệp',
    }),
    ApiQuery({
        name: 'minPrice',
        required: false,
        type: Number,
        minimum: 0,
        description: 'Giá hiệu lực thấp nhất (VND)',
    }),
    ApiQuery({
        name: 'maxPrice',
        required: false,
        type: Number,
        minimum: 0,
        description: 'Giá hiệu lực cao nhất (VND)',
    }),
    ApiQuery({
        name: 'minRating',
        required: false,
        type: Number,
        minimum: 0,
        maximum: 5,
    }),
    ApiQuery({
        name: 'sort',
        required: false,
        enum: CourseSort,
        example: CourseSort.NEWEST,
    }),
    ApiQuery({
        name: 'page',
        required: false,
        type: Number,
        minimum: 1,
        example: 1,
    }),
    ApiQuery({
        name: 'limit',
        required: false,
        type: Number,
        minimum: 1,
        maximum: 50,
        example: 12,
    }),
    ApiResponse({
        status: 200,
        schema: responseEnvelope({
            allOf: [{ $ref: getSchemaPath(CourseListResponseDto) }],
        }),
    }),
    ApiResponse({ status: 400, description: 'Query parameter không hợp lệ' }),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CourseQueryDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getCourses", null);
__decorate([
    Get('courses/featured'),
    ApiOperation({ summary: 'Lấy khóa học nổi bật cho trang chủ' }),
    ApiQuery({
        name: 'limit',
        required: false,
        type: Number,
        minimum: 1,
        maximum: 12,
        example: 8,
    }),
    ApiResponse({
        status: 200,
        schema: responseEnvelope({
            type: 'array',
            items: { $ref: getSchemaPath(CourseCardResponseDto) },
        }),
    }),
    ApiResponse({
        status: 400,
        description: 'limit phải là số nguyên từ 1 đến 12',
    }),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [FeaturedQueryDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getFeaturedCourses", null);
__decorate([
    Get('courses/:id'),
    ApiOperation({ summary: 'Xem chi tiết khóa học đã duyệt' }),
    ApiParam({
        name: 'id',
        description: 'Mongo ObjectId của khóa học',
        example: '6650c1f6f2f4f6e4c8bfe125',
    }),
    ApiResponse({
        status: 200,
        schema: responseEnvelope({
            allOf: [{ $ref: getSchemaPath(CourseDetailResponseDto) }],
        }),
    }),
    ApiResponse({
        status: 404,
        description: 'Khóa học không tồn tại hoặc chưa được duyệt',
    }),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getCourseById", null);
CoursesController = __decorate([
    ApiTags('Public Courses'),
    ApiExtraModels(CategoryResponseDto, CourseListResponseDto, CourseCardResponseDto, CourseDetailResponseDto),
    Public(),
    Controller(),
    __metadata("design:paramtypes", [CoursesService])
], CoursesController);
export { CoursesController };
//# sourceMappingURL=courses.controller.js.map