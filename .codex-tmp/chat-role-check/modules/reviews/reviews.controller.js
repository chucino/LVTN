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
import { Body, Controller, Get, Param, Post, Put, Query, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CourseReviewsListResponseDto, ListCourseReviewsQueryDto, MyCourseReviewStateDto, ReportCourseReviewDto, UpsertCourseReviewDto, } from './dto/course-review.dto.js';
import { ReviewsService } from './reviews.service.js';
let ReviewsController = class ReviewsController {
    reviewsService;
    constructor(reviewsService) {
        this.reviewsService = reviewsService;
    }
    async listCourseReviews(courseId, query) {
        return this.reviewsService.listCourseReviews(courseId, query);
    }
    async getMyCourseReviewState(user, courseId) {
        return this.reviewsService.getMyCourseReviewState(user, courseId);
    }
    async upsertMyCourseReview(user, courseId, dto) {
        return this.reviewsService.upsertMyCourseReview(user, courseId, dto);
    }
    async reportCourseReview(user, courseId, reviewId, dto) {
        return this.reviewsService.reportCourseReview(user, courseId, reviewId, dto);
    }
};
__decorate([
    Public(),
    Get(),
    ApiOperation({
        summary: 'Lấy thống kê sao và danh sách đánh giá công khai của khóa học (ưu tiên đánh giá có chữ lên đầu)',
    }),
    ApiParam({ name: 'courseId', description: 'ObjectId của khóa học' }),
    ApiResponse({ status: 200, type: CourseReviewsListResponseDto }),
    __param(0, Param('courseId')),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ListCourseReviewsQueryDto]),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "listCourseReviews", null);
__decorate([
    Get('me'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.INSTRUCTOR, Role.ADMIN),
    ApiOperation({
        summary: 'Kiểm tra quyền đánh giá khóa học của người dùng hiện tại và lấy đánh giá đã gửi (nếu có)',
    }),
    ApiParam({ name: 'courseId', description: 'ObjectId của khóa học' }),
    ApiResponse({ status: 200, type: MyCourseReviewStateDto }),
    __param(0, CurrentUser()),
    __param(1, Param('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "getMyCourseReviewState", null);
__decorate([
    Put('me'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT),
    ApiOperation({
        summary: 'Gửi mới hoặc cập nhật đánh giá 1–5 sao kèm nhận xét của học viên đã hoàn thành 100% khóa học',
    }),
    ApiParam({ name: 'courseId', description: 'ObjectId của khóa học' }),
    __param(0, CurrentUser()),
    __param(1, Param('courseId')),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, UpsertCourseReviewDto]),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "upsertMyCourseReview", null);
__decorate([
    Post(':reviewId/report'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.INSTRUCTOR, Role.ADMIN),
    ApiOperation({
        summary: 'Báo cáo nhận xét đánh giá khóa học vi phạm tiêu chuẩn cộng đồng (đẩy vào hàng đợi kiểm duyệt 2 tuyến)',
    }),
    ApiParam({ name: 'courseId', description: 'ObjectId của khóa học' }),
    ApiParam({ name: 'reviewId', description: 'ObjectId của đánh giá' }),
    __param(0, CurrentUser()),
    __param(1, Param('courseId')),
    __param(2, Param('reviewId')),
    __param(3, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, ReportCourseReviewDto]),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "reportCourseReview", null);
ReviewsController = __decorate([
    ApiTags('Course Reviews (Đánh giá khóa học)'),
    Controller('courses/:courseId/reviews'),
    __metadata("design:paramtypes", [ReviewsService])
], ReviewsController);
export { ReviewsController };
//# sourceMappingURL=reviews.controller.js.map