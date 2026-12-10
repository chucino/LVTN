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
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CourseLearningOverviewDto, EnrollmentStatusResponseDto, LessonLearningDetailDto, LessonProgressUpdateResponseDto, MyEnrolledCourseItemDto, SubmitQuizResponseDto, } from './dto/enrollment-response.dto.js';
import { ManageCourseStudentsQueryDto, ManageCourseStudentsResponseDto, } from './dto/manage-course-students.dto.js';
import { SubmitQuizDto } from './dto/submit-quiz.dto.js';
import { MyCoursesQueryDto, UpdateLessonProgressDto, } from './dto/update-lesson-progress.dto.js';
import { EnrollmentsService } from './enrollments.service.js';
let EnrollmentsController = class EnrollmentsController {
    enrollmentsService;
    constructor(enrollmentsService) {
        this.enrollmentsService = enrollmentsService;
    }
    enrollCourse(courseId, user) {
        return this.enrollmentsService.enrollCourse(user.userId, courseId);
    }
    getEnrollmentStatus(courseId, user) {
        return this.enrollmentsService.getEnrollmentStatus(user.userId, courseId);
    }
    getMyCourses(query, user) {
        return this.enrollmentsService.getMyCourses(user.userId, query);
    }
    getCourseLearning(courseId, user) {
        return this.enrollmentsService.getCourseLearning(user.userId, courseId, user.role);
    }
    getLessonForLearning(courseId, lessonId, user) {
        return this.enrollmentsService.getLessonForLearning(user.userId, courseId, lessonId, user.role);
    }
    updateLessonProgress(courseId, lessonId, dto, user) {
        return this.enrollmentsService.updateLessonProgress(user.userId, courseId, lessonId, dto, user.role);
    }
    submitLessonQuiz(courseId, lessonId, dto, user) {
        return this.enrollmentsService.submitLessonQuiz(user.userId, courseId, lessonId, dto, user.role);
    }
    getCourseStudents(courseId, query, user) {
        return this.enrollmentsService.getCourseStudentsForManager(courseId, user, query);
    }
};
__decorate([
    Post('courses/:courseId/enroll'),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
        summary: 'Đăng ký học khóa học FREE (tạo Enrollment và mở khóa bài học đầu tiên)',
    }),
    ApiParam({
        name: 'courseId',
        example: '6650c1f6f2f4f6e4c8bfe125',
        description: 'Mongo ObjectId của khóa học',
    }),
    ApiResponse({ status: 201, type: CourseLearningOverviewDto }),
    ApiResponse({
        status: 403,
        description: 'Chỉ học viên được đăng ký hoặc khóa học thuộc loại PRO',
    }),
    ApiResponse({
        status: 409,
        description: 'Học viên đã đăng ký khóa học này trước đó',
    }),
    __param(0, Param('courseId')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EnrollmentsController.prototype, "enrollCourse", null);
__decorate([
    Get('courses/:courseId/enrollment-status'),
    ApiOperation({
        summary: 'Kiểm tra trạng thái đăng ký và tiến độ của người dùng hiện tại đối với khóa học',
    }),
    ApiParam({
        name: 'courseId',
        example: '6650c1f6f2f4f6e4c8bfe125',
    }),
    ApiResponse({ status: 200, type: EnrollmentStatusResponseDto }),
    __param(0, Param('courseId')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EnrollmentsController.prototype, "getEnrollmentStatus", null);
__decorate([
    Get('enrollments/my-courses'),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT),
    ApiOperation({
        summary: 'Lấy danh sách các khóa học đã đăng ký của học viên',
    }),
    ApiResponse({ status: 200, type: [MyEnrolledCourseItemDto] }),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [MyCoursesQueryDto, Object]),
    __metadata("design:returntype", Promise)
], EnrollmentsController.prototype, "getMyCourses", null);
__decorate([
    Get('enrollments/courses/:courseId/learning'),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.INSTRUCTOR, Role.ADMIN),
    ApiOperation({
        summary: 'Lấy toàn bộ lộ trình chương/bài giảng (Học viên xem theo tiến độ mở khóa tuần tự; Giảng viên/Admin xem ở chế độ Preview mở khóa toàn bộ bài)',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiResponse({ status: 200, type: CourseLearningOverviewDto }),
    ApiResponse({ status: 403, description: 'Chưa đăng ký khóa học này hoặc khóa học chưa xuất bản' }),
    __param(0, Param('courseId')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EnrollmentsController.prototype, "getCourseLearning", null);
__decorate([
    Get('enrollments/courses/:courseId/lessons/:lessonId'),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.INSTRUCTOR, Role.ADMIN),
    ApiOperation({
        summary: 'Xem chi tiết bài giảng đang mở khóa (videoUrl, ghi chép, câu hỏi trắc nghiệm)',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiParam({ name: 'lessonId', example: '6650c1f6f2f4f6e4c8bfe126' }),
    ApiResponse({ status: 200, type: LessonLearningDetailDto }),
    ApiResponse({
        status: 403,
        description: 'Chưa đăng ký khóa học hoặc bài học đang ở trạng thái LOCKED',
    }),
    __param(0, Param('courseId')),
    __param(1, Param('lessonId')),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], EnrollmentsController.prototype, "getLessonForLearning", null);
__decorate([
    Patch('enrollments/courses/:courseId/lessons/:lessonId/progress'),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.INSTRUCTOR, Role.ADMIN),
    ApiOperation({
        summary: 'Lưu vị trí đang xem video và/hoặc đánh dấu đã xem hết video (ở chế độ Preview của Giảng viên/Admin thì không lưu vào DB)',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiParam({ name: 'lessonId', example: '6650c1f6f2f4f6e4c8bfe126' }),
    ApiResponse({ status: 200, type: LessonProgressUpdateResponseDto }),
    __param(0, Param('courseId')),
    __param(1, Param('lessonId')),
    __param(2, Body()),
    __param(3, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, UpdateLessonProgressDto, Object]),
    __metadata("design:returntype", Promise)
], EnrollmentsController.prototype, "updateLessonProgress", null);
__decorate([
    Post('enrollments/courses/:courseId/lessons/:lessonId/quiz-submit'),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.INSTRUCTOR, Role.ADMIN),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Nộp câu trả lời trắc nghiệm (ở chế độ Preview của Giảng viên/Admin thì chấm điểm trực tiếp không lưu vào DB)',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiParam({ name: 'lessonId', example: '6650c1f6f2f4f6e4c8bfe126' }),
    ApiResponse({ status: 200, type: SubmitQuizResponseDto }),
    ApiResponse({
        status: 400,
        description: 'Chưa xem hết video hoặc chưa trả lời đủ số câu hỏi của bài',
    }),
    __param(0, Param('courseId')),
    __param(1, Param('lessonId')),
    __param(2, Body()),
    __param(3, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, SubmitQuizDto, Object]),
    __metadata("design:returntype", Promise)
], EnrollmentsController.prototype, "submitLessonQuiz", null);
__decorate([
    Get('manage/courses/:courseId/students'),
    UseGuards(RolesGuard),
    Roles(Role.INSTRUCTOR, Role.ADMIN),
    ApiOperation({
        summary: 'Giảng viên hoặc Admin xem danh sách, thống kê và tiến độ học viên của khóa học',
    }),
    ApiParam({ name: 'courseId', example: '6650c1f6f2f4f6e4c8bfe125' }),
    ApiResponse({ status: 200, type: ManageCourseStudentsResponseDto }),
    ApiResponse({
        status: 403,
        description: 'Giảng viên không có quyền quản lý khóa học của người khác',
    }),
    ApiResponse({
        status: 404,
        description: 'Không tìm thấy khóa học',
    }),
    __param(0, Param('courseId')),
    __param(1, Query()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ManageCourseStudentsQueryDto, Object]),
    __metadata("design:returntype", Promise)
], EnrollmentsController.prototype, "getCourseStudents", null);
EnrollmentsController = __decorate([
    ApiTags('Enrollments & Learning'),
    ApiBearerAuth(),
    Controller(),
    __metadata("design:paramtypes", [EnrollmentsService])
], EnrollmentsController);
export { EnrollmentsController };
//# sourceMappingURL=enrollments.controller.js.map