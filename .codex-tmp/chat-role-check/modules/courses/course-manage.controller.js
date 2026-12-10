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
import { applyDecorators, Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards, } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiExtraModels, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiParam, ApiResponse, ApiTags, ApiUnauthorizedResponse, getSchemaPath, } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { ChapterParamsDto, CourseParamsDto, CreateChapterDto, CreateLessonDto, CreateManageCourseDto, CreateQuizQuestionDto, LessonParamsDto, ManageCourseIdParamsDto, ManageCourseQueryDto, QuizQuestionParamsDto, RejectManageCourseDto, ReorderChaptersDto, ReorderLessonsDto, UpdateChapterDto, UpdateLessonDto, UpdateManageCourseDto, UpdateQuizQuestionDto, } from './dto/manage-course.dto.js';
import { ManageCourseDetailDto, ManageCourseListDto, ManageInstructorOptionDto, } from './dto/manage-course-response.dto.js';
import { CourseManageService } from './course-manage.service.js';
function successEnvelope(data, statusCode = HttpStatus.OK) {
    return {
        type: 'object',
        properties: {
            success: { type: 'boolean', example: true },
            statusCode: { type: 'number', example: statusCode },
            data: data,
            timestamp: { type: 'string', format: 'date-time' },
        },
    };
}
function ManageApiErrors() {
    return applyDecorators(ApiBadRequestResponse({ description: 'Dữ liệu đầu vào không hợp lệ' }), ApiUnauthorizedResponse({ description: 'Chưa đăng nhập hoặc token không hợp lệ' }), ApiForbiddenResponse({ description: 'Không đủ quyền hoặc không sở hữu khóa học' }), ApiNotFoundResponse({ description: 'Không tìm thấy khóa học hoặc nội dung' }), ApiConflictResponse({ description: 'Trạng thái hiện tại không cho phép thao tác' }));
}
function CourseDetailResponse(status = HttpStatus.OK) {
    return ApiResponse({
        status,
        schema: successEnvelope({ $ref: getSchemaPath(ManageCourseDetailDto) }, status),
    });
}
let CourseManageController = class CourseManageController {
    courseManageService;
    constructor(courseManageService) {
        this.courseManageService = courseManageService;
    }
    listCourses(query, actor) {
        return this.courseManageService.listCourses(query, actor);
    }
    createCourse(input, actor) {
        return this.courseManageService.createCourse(input, actor);
    }
    getCourse(params, actor) {
        return this.courseManageService.getCourse(params.id, actor);
    }
    updateCourse(params, input, actor) {
        return this.courseManageService.updateCourse(params.id, input, actor);
    }
    deleteCourse(params, actor) {
        return this.courseManageService.deleteCourse(params.id, actor);
    }
    submitCourse(params, actor) {
        return this.courseManageService.submitCourse(params.id, actor);
    }
    withdrawCourse(params, actor) {
        return this.courseManageService.withdrawCourse(params.id, actor);
    }
    approveCourse(params, actor) {
        return this.courseManageService.approveCourse(params.id, actor);
    }
    rejectCourse(params, input, actor) {
        return this.courseManageService.rejectCourse(params.id, input, actor);
    }
    hideCourse(params, actor) {
        return this.courseManageService.hideCourse(params.id, actor);
    }
    getInstructors(actor) {
        return this.courseManageService.getActiveInstructors(actor);
    }
    addChapter(params, input, actor) {
        return this.courseManageService.addChapter(params.courseId, input, actor);
    }
    reorderChapters(params, input, actor) {
        return this.courseManageService.reorderChapters(params.courseId, input, actor);
    }
    updateChapter(params, input, actor) {
        return this.courseManageService.updateChapter(params.courseId, params.chapterId, input, actor);
    }
    deleteChapter(params, actor) {
        return this.courseManageService.deleteChapter(params.courseId, params.chapterId, actor);
    }
    addLesson(params, input, actor) {
        return this.courseManageService.addLesson(params.courseId, params.chapterId, input, actor);
    }
    reorderLessons(params, input, actor) {
        return this.courseManageService.reorderLessons(params.courseId, params.chapterId, input, actor);
    }
    updateLesson(params, input, actor) {
        return this.courseManageService.updateLesson(params.courseId, params.chapterId, params.lessonId, input, actor);
    }
    deleteLesson(params, actor) {
        return this.courseManageService.deleteLesson(params.courseId, params.chapterId, params.lessonId, actor);
    }
    addQuizQuestion(params, input, actor) {
        return this.courseManageService.addQuizQuestion(params.courseId, params.chapterId, params.lessonId, input, actor);
    }
    updateQuizQuestion(params, input, actor) {
        return this.courseManageService.updateQuizQuestion(params.courseId, params.chapterId, params.lessonId, params.questionId, input, actor);
    }
    deleteQuizQuestion(params, actor) {
        return this.courseManageService.deleteQuizQuestion(params.courseId, params.chapterId, params.lessonId, params.questionId, actor);
    }
};
__decorate([
    Get('courses'),
    ApiOperation({ summary: 'Danh sách khóa học được phép quản lý' }),
    ApiResponse({
        status: 200,
        schema: successEnvelope({ $ref: getSchemaPath(ManageCourseListDto) }),
    }),
    ManageApiErrors(),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseQueryDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "listCourses", null);
__decorate([
    Post('courses'),
    Roles(Role.ADMIN),
    ApiOperation({ summary: 'Tạo khóa học ở trạng thái DRAFT (Chỉ ADMIN)' }),
    CourseDetailResponse(HttpStatus.CREATED),
    ManageApiErrors(),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateManageCourseDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "createCourse", null);
__decorate([
    Get('courses/:id'),
    ApiOperation({ summary: 'Chi tiết khóa học để quản lý nội dung' }),
    ApiParam({ name: 'id', description: 'Mongo ObjectId của khóa học' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseIdParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "getCourse", null);
__decorate([
    Patch('courses/:id'),
    Roles(Role.ADMIN),
    ApiOperation({ summary: 'Cập nhật thông tin khóa học (Chỉ ADMIN)' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseIdParamsDto,
        UpdateManageCourseDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "updateCourse", null);
__decorate([
    Delete('courses/:id'),
    Roles(Role.ADMIN),
    ApiOperation({ summary: 'Xóa khóa học ở trạng thái được phép (Chỉ ADMIN)' }),
    ApiResponse({ status: 200, description: 'Khóa học đã được xóa' }),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseIdParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "deleteCourse", null);
__decorate([
    Post('courses/:id/submit'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Gửi khóa DRAFT chờ Admin duyệt' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseIdParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "submitCourse", null);
__decorate([
    Post('courses/:id/withdraw'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Thu hồi khóa đang PENDING về DRAFT' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseIdParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "withdrawCourse", null);
__decorate([
    Post('courses/:id/approve'),
    HttpCode(HttpStatus.OK),
    Roles(Role.ADMIN),
    ApiOperation({ summary: 'Duyệt khóa PENDING hoặc hiện lại khóa HIDDEN' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseIdParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "approveCourse", null);
__decorate([
    Post('courses/:id/reject'),
    HttpCode(HttpStatus.OK),
    Roles(Role.ADMIN),
    ApiOperation({ summary: 'Từ chối khóa PENDING và lưu lý do' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseIdParamsDto,
        RejectManageCourseDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "rejectCourse", null);
__decorate([
    Post('courses/:id/hide'),
    HttpCode(HttpStatus.OK),
    Roles(Role.ADMIN),
    ApiOperation({ summary: 'Ẩn khóa APPROVED khỏi API công khai' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageCourseIdParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "hideCourse", null);
__decorate([
    Get('instructors'),
    Roles(Role.ADMIN),
    ApiOperation({ summary: 'Danh sách giảng viên ACTIVE để gán khóa học' }),
    ApiResponse({
        status: 200,
        schema: successEnvelope({
            type: 'array',
            items: { $ref: getSchemaPath(ManageInstructorOptionDto) },
        }),
    }),
    ManageApiErrors(),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "getInstructors", null);
__decorate([
    Post('courses/:courseId/chapters'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Thêm chương vào cuối khóa học' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CourseParamsDto,
        CreateChapterDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "addChapter", null);
__decorate([
    Patch('courses/:courseId/chapters/reorder'),
    ApiOperation({ summary: 'Sắp xếp lại toàn bộ chương' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CourseParamsDto,
        ReorderChaptersDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "reorderChapters", null);
__decorate([
    Patch('courses/:courseId/chapters/:chapterId'),
    ApiOperation({ summary: 'Đổi tên chương' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ChapterParamsDto,
        UpdateChapterDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "updateChapter", null);
__decorate([
    Delete('courses/:courseId/chapters/:chapterId'),
    ApiOperation({ summary: 'Xóa chương và toàn bộ nội dung con' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ChapterParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "deleteChapter", null);
__decorate([
    Post('courses/:courseId/chapters/:chapterId/lessons'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Thêm bài giảng vào cuối chương' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ChapterParamsDto,
        CreateLessonDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "addLesson", null);
__decorate([
    Patch('courses/:courseId/chapters/:chapterId/lessons/reorder'),
    ApiOperation({ summary: 'Sắp xếp lại toàn bộ bài giảng trong chương' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ChapterParamsDto,
        ReorderLessonsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "reorderLessons", null);
__decorate([
    Patch('courses/:courseId/chapters/:chapterId/lessons/:lessonId'),
    ApiOperation({ summary: 'Cập nhật bài giảng' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LessonParamsDto,
        UpdateLessonDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "updateLesson", null);
__decorate([
    Delete('courses/:courseId/chapters/:chapterId/lessons/:lessonId'),
    ApiOperation({ summary: 'Xóa bài giảng và câu hỏi trắc nghiệm con' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LessonParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "deleteLesson", null);
__decorate([
    Post('courses/:courseId/chapters/:chapterId/lessons/:lessonId/quiz-questions'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Thêm câu trắc nghiệm cho bài giảng' }),
    ApiResponse({
        status: 200,
        description: 'correctOption là chỉ số đáp án bắt đầu từ 0; trả về ManageCourseDetail mới nhất.',
    }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LessonParamsDto,
        CreateQuizQuestionDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "addQuizQuestion", null);
__decorate([
    Patch('courses/:courseId/chapters/:chapterId/lessons/:lessonId/quiz-questions/:questionId'),
    ApiOperation({ summary: 'Cập nhật câu trắc nghiệm' }),
    ApiResponse({
        status: 200,
        description: 'correctOption là chỉ số đáp án bắt đầu từ 0; trả về ManageCourseDetail mới nhất.',
    }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [QuizQuestionParamsDto,
        UpdateQuizQuestionDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "updateQuizQuestion", null);
__decorate([
    Delete('courses/:courseId/chapters/:chapterId/lessons/:lessonId/quiz-questions/:questionId'),
    ApiOperation({ summary: 'Xóa câu trắc nghiệm' }),
    CourseDetailResponse(),
    ManageApiErrors(),
    __param(0, Param()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [QuizQuestionParamsDto, Object]),
    __metadata("design:returntype", Promise)
], CourseManageController.prototype, "deleteQuizQuestion", null);
CourseManageController = __decorate([
    ApiTags('Course Management'),
    ApiBearerAuth('bearer'),
    ApiExtraModels(ManageCourseDetailDto, ManageCourseListDto, ManageInstructorOptionDto),
    UseGuards(RolesGuard),
    Roles(Role.INSTRUCTOR, Role.ADMIN),
    Controller('manage'),
    __metadata("design:paramtypes", [CourseManageService])
], CourseManageController);
export { CourseManageController };
//# sourceMappingURL=course-manage.controller.js.map