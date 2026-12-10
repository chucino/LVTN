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
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { CreateLessonCommentDto, LessonCommentItemDto, LessonCommentsResponseDto, ManageReportsQueryDto, ManageReportsResponseDto, ReportLessonCommentDto, ResolveReportDto, ToggleCommentReactionDto, } from './dto/lesson-comment.dto.js';
import { QuestionsService } from './questions.service.js';
let QuestionsController = class QuestionsController {
    questionsService;
    constructor(questionsService) {
        this.questionsService = questionsService;
    }
    listLessonComments(courseId, lessonId, user) {
        return this.questionsService.listLessonComments(user, courseId, lessonId);
    }
    createLessonComment(courseId, lessonId, dto, user) {
        return this.questionsService.createLessonComment(user, courseId, lessonId, dto);
    }
    toggleCommentReaction(courseId, lessonId, commentId, dto, user) {
        return this.questionsService.toggleCommentReaction(user, courseId, lessonId, commentId, dto);
    }
    reportComment(courseId, lessonId, commentId, dto, user) {
        return this.questionsService.reportComment(user, courseId, lessonId, commentId, dto);
    }
    deleteComment(courseId, lessonId, commentId, user) {
        return this.questionsService.deleteComment(user, courseId, lessonId, commentId);
    }
};
__decorate([
    Get(),
    ApiOperation({
        summary: 'Lấy danh sách bình luận (hỏi đáp) và các câu trả lời của bài giảng',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiParam({ name: 'lessonId', example: '6650c1f6f2f4f6e4c8bfe201' }),
    ApiResponse({ status: 200, type: LessonCommentsResponseDto }),
    __param(0, Param('courseId')),
    __param(1, Param('lessonId')),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], QuestionsController.prototype, "listLessonComments", null);
__decorate([
    Post(),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
        summary: 'Gửi bình luận mới hoặc phản hồi câu trả lời trong bài giảng',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiParam({ name: 'lessonId', example: '6650c1f6f2f4f6e4c8bfe201' }),
    ApiResponse({ status: 201, type: LessonCommentItemDto }),
    __param(0, Param('courseId')),
    __param(1, Param('lessonId')),
    __param(2, Body()),
    __param(3, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, CreateLessonCommentDto, Object]),
    __metadata("design:returntype", Promise)
], QuestionsController.prototype, "createLessonComment", null);
__decorate([
    Post(':commentId/reactions'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Nhấn Thích hoặc bỏ Thích trên bình luận bài giảng',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiParam({ name: 'lessonId', example: '6650c1f6f2f4f6e4c8bfe201' }),
    ApiParam({ name: 'commentId', example: '6650c1f6f2f4f6e4c8bfe888' }),
    ApiResponse({ status: 200, type: LessonCommentItemDto }),
    __param(0, Param('courseId')),
    __param(1, Param('lessonId')),
    __param(2, Param('commentId')),
    __param(3, Body()),
    __param(4, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, ToggleCommentReactionDto, Object]),
    __metadata("design:returntype", Promise)
], QuestionsController.prototype, "toggleCommentReaction", null);
__decorate([
    Post(':commentId/report'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Báo cáo bình luận vi phạm (spam, quảng cáo, nội dung sai lệch)',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiParam({ name: 'lessonId', example: '6650c1f6f2f4f6e4c8bfe201' }),
    ApiParam({ name: 'commentId', example: '6650c1f6f2f4f6e4c8bfe888' }),
    __param(0, Param('courseId')),
    __param(1, Param('lessonId')),
    __param(2, Param('commentId')),
    __param(3, Body()),
    __param(4, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, ReportLessonCommentDto, Object]),
    __metadata("design:returntype", Promise)
], QuestionsController.prototype, "reportComment", null);
__decorate([
    Delete(':commentId'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Xóa bình luận (chỉ cho phép tác giả bình luận, Giảng viên khóa học hoặc Admin)',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiParam({ name: 'lessonId', example: '6650c1f6f2f4f6e4c8bfe201' }),
    ApiParam({ name: 'commentId', example: '6650c1f6f2f4f6e4c8bfe888' }),
    __param(0, Param('courseId')),
    __param(1, Param('lessonId')),
    __param(2, Param('commentId')),
    __param(3, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], QuestionsController.prototype, "deleteComment", null);
QuestionsController = __decorate([
    ApiTags('Lesson Questions & Discussions'),
    ApiBearerAuth(),
    Controller('courses/:courseId/lessons/:lessonId/comments'),
    __metadata("design:paramtypes", [QuestionsService])
], QuestionsController);
export { QuestionsController };
let ManageReportsController = class ManageReportsController {
    questionsService;
    constructor(questionsService) {
        this.questionsService = questionsService;
    }
    listManageReports(query, user) {
        return this.questionsService.listManageReports(user, query);
    }
    resolveReport(reportId, dto, user) {
        return this.questionsService.resolveReport(user, reportId, dto);
    }
};
__decorate([
    Get(),
    ApiOperation({
        summary: 'Lấy hàng đợi xử lý báo cáo vi phạm cho Giảng viên (khóa học mình dạy) và Admin (toàn hệ thống)',
    }),
    ApiResponse({ status: 200, type: ManageReportsResponseDto }),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageReportsQueryDto, Object]),
    __metadata("design:returntype", Promise)
], ManageReportsController.prototype, "listManageReports", null);
__decorate([
    Patch(':reportId/resolve'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Xử lý báo cáo vi phạm (Bỏ qua, Ẩn bình luận & nhắc nhở, Ẩn & cảnh cáo, Khôi phục, hoặc Chuyển lên Admin)',
    }),
    __param(0, Param('reportId')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ResolveReportDto, Object]),
    __metadata("design:returntype", Promise)
], ManageReportsController.prototype, "resolveReport", null);
ManageReportsController = __decorate([
    ApiTags('Moderation Reports Queue'),
    ApiBearerAuth(),
    Controller('manage/reports'),
    __metadata("design:paramtypes", [QuestionsService])
], ManageReportsController);
export { ManageReportsController };
let NotificationsController = class NotificationsController {
    questionsService;
    constructor(questionsService) {
        this.questionsService = questionsService;
    }
    listMyNotifications(user) {
        return this.questionsService.listMyNotifications(user);
    }
    markAllNotificationsRead(user) {
        return this.questionsService.markAllNotificationsRead(user);
    }
};
__decorate([
    Get(),
    ApiOperation({
        summary: 'Lấy danh sách thông báo mới nhất của người dùng hiện tại',
    }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "listMyNotifications", null);
__decorate([
    Patch('read-all'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Đánh dấu tất cả thông báo là đã đọc',
    }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "markAllNotificationsRead", null);
NotificationsController = __decorate([
    ApiTags('Notifications'),
    ApiBearerAuth(),
    Controller('notifications'),
    __metadata("design:paramtypes", [QuestionsService])
], NotificationsController);
export { NotificationsController };
//# sourceMappingURL=questions.controller.js.map