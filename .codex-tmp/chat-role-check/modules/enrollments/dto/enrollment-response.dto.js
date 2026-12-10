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
import { CourseType } from '../../../common/constants/course.enum.js';
import { EnrollmentStatus, LessonStatus, } from '../../../common/constants/learning.enum.js';
import { CertificateResponseDto } from '../../certificates/dto/certificate-response.dto.js';
export class EnrollmentStatusResponseDto {
    enrolled;
    enrollmentId;
    status;
    progressPercent;
    lastLessonId;
    enrolledAt;
    completedAt;
    certificateCode;
}
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], EnrollmentStatusResponseDto.prototype, "enrolled", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe501', nullable: true }),
    __metadata("design:type", Object)
], EnrollmentStatusResponseDto.prototype, "enrollmentId", void 0);
__decorate([
    ApiProperty({
        enum: EnrollmentStatus,
        example: EnrollmentStatus.LEARNING,
        nullable: true,
    }),
    __metadata("design:type", Object)
], EnrollmentStatusResponseDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ example: 33 }),
    __metadata("design:type", Number)
], EnrollmentStatusResponseDto.prototype, "progressPercent", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe126', nullable: true }),
    __metadata("design:type", Object)
], EnrollmentStatusResponseDto.prototype, "lastLessonId", void 0);
__decorate([
    ApiProperty({ example: '2026-11-02T08:00:00.000Z', nullable: true }),
    __metadata("design:type", Object)
], EnrollmentStatusResponseDto.prototype, "enrolledAt", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], EnrollmentStatusResponseDto.prototype, "completedAt", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], EnrollmentStatusResponseDto.prototype, "certificateCode", void 0);
export class MyEnrolledCourseItemDto {
    enrollmentId;
    courseId;
    title;
    thumbnail;
    type;
    level;
    totalLessons;
    totalDuration;
    instructorName;
    status;
    progressPercent;
    lastLessonId;
    enrolledAt;
    completedAt;
    certificateCode;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe501' }),
    __metadata("design:type", String)
], MyEnrolledCourseItemDto.prototype, "enrollmentId", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    __metadata("design:type", String)
], MyEnrolledCourseItemDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty({ example: 'HTML và CSS cơ bản' }),
    __metadata("design:type", String)
], MyEnrolledCourseItemDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], MyEnrolledCourseItemDto.prototype, "thumbnail", void 0);
__decorate([
    ApiProperty({ enum: CourseType, example: CourseType.FREE }),
    __metadata("design:type", String)
], MyEnrolledCourseItemDto.prototype, "type", void 0);
__decorate([
    ApiProperty({ example: 'Người mới bắt đầu' }),
    __metadata("design:type", String)
], MyEnrolledCourseItemDto.prototype, "level", void 0);
__decorate([
    ApiProperty({ example: 12 }),
    __metadata("design:type", Number)
], MyEnrolledCourseItemDto.prototype, "totalLessons", void 0);
__decorate([
    ApiProperty({ example: 5400 }),
    __metadata("design:type", Number)
], MyEnrolledCourseItemDto.prototype, "totalDuration", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Minh An' }),
    __metadata("design:type", String)
], MyEnrolledCourseItemDto.prototype, "instructorName", void 0);
__decorate([
    ApiProperty({ enum: EnrollmentStatus, example: EnrollmentStatus.LEARNING }),
    __metadata("design:type", String)
], MyEnrolledCourseItemDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ example: 25 }),
    __metadata("design:type", Number)
], MyEnrolledCourseItemDto.prototype, "progressPercent", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe126', nullable: true }),
    __metadata("design:type", Object)
], MyEnrolledCourseItemDto.prototype, "lastLessonId", void 0);
__decorate([
    ApiProperty({ example: '2026-11-02T08:00:00.000Z' }),
    __metadata("design:type", String)
], MyEnrolledCourseItemDto.prototype, "enrolledAt", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], MyEnrolledCourseItemDto.prototype, "completedAt", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], MyEnrolledCourseItemDto.prototype, "certificateCode", void 0);
export class CurriculumLessonItemDto {
    id;
    title;
    order;
    duration;
    hasVideo;
    hasText;
    hasFile;
    hasQuiz;
    quizCount;
    status;
    lastPositionSec;
    watchedSeconds;
    watchedFully;
    quizPassed;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe126' }),
    __metadata("design:type", String)
], CurriculumLessonItemDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: '1.1 Cấu trúc một trang web' }),
    __metadata("design:type", String)
], CurriculumLessonItemDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], CurriculumLessonItemDto.prototype, "order", void 0);
__decorate([
    ApiProperty({ example: 420 }),
    __metadata("design:type", Number)
], CurriculumLessonItemDto.prototype, "duration", void 0);
__decorate([
    ApiPropertyOptional({ example: true }),
    __metadata("design:type", Boolean)
], CurriculumLessonItemDto.prototype, "hasVideo", void 0);
__decorate([
    ApiPropertyOptional({ example: false }),
    __metadata("design:type", Boolean)
], CurriculumLessonItemDto.prototype, "hasText", void 0);
__decorate([
    ApiPropertyOptional({ example: false }),
    __metadata("design:type", Boolean)
], CurriculumLessonItemDto.prototype, "hasFile", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], CurriculumLessonItemDto.prototype, "hasQuiz", void 0);
__decorate([
    ApiProperty({ example: 2 }),
    __metadata("design:type", Number)
], CurriculumLessonItemDto.prototype, "quizCount", void 0);
__decorate([
    ApiProperty({ enum: LessonStatus, example: LessonStatus.UNLOCKED }),
    __metadata("design:type", String)
], CurriculumLessonItemDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ example: 120 }),
    __metadata("design:type", Number)
], CurriculumLessonItemDto.prototype, "lastPositionSec", void 0);
__decorate([
    ApiProperty({ example: 120, required: false }),
    __metadata("design:type", Number)
], CurriculumLessonItemDto.prototype, "watchedSeconds", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], CurriculumLessonItemDto.prototype, "watchedFully", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], CurriculumLessonItemDto.prototype, "quizPassed", void 0);
export class CurriculumChapterItemDto {
    id;
    title;
    order;
    lessons;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe127' }),
    __metadata("design:type", String)
], CurriculumChapterItemDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Chương 1: Làm quen Web' }),
    __metadata("design:type", String)
], CurriculumChapterItemDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], CurriculumChapterItemDto.prototype, "order", void 0);
__decorate([
    ApiProperty({ type: [CurriculumLessonItemDto] }),
    __metadata("design:type", Array)
], CurriculumChapterItemDto.prototype, "lessons", void 0);
export class CourseLearningOverviewDto {
    enrollmentId;
    courseId;
    courseTitle;
    courseType;
    status;
    progressPercent;
    completedLessons;
    totalLessons;
    lastLessonId;
    enrolledAt;
    completedAt;
    certificate;
    chapters;
    isPreviewMode;
    canManageCourse;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe501' }),
    __metadata("design:type", String)
], CourseLearningOverviewDto.prototype, "enrollmentId", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    __metadata("design:type", String)
], CourseLearningOverviewDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty({ example: 'HTML và CSS cơ bản' }),
    __metadata("design:type", String)
], CourseLearningOverviewDto.prototype, "courseTitle", void 0);
__decorate([
    ApiProperty({ enum: CourseType, example: CourseType.FREE }),
    __metadata("design:type", String)
], CourseLearningOverviewDto.prototype, "courseType", void 0);
__decorate([
    ApiProperty({ enum: EnrollmentStatus, example: EnrollmentStatus.LEARNING }),
    __metadata("design:type", String)
], CourseLearningOverviewDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ example: 33 }),
    __metadata("design:type", Number)
], CourseLearningOverviewDto.prototype, "progressPercent", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], CourseLearningOverviewDto.prototype, "completedLessons", void 0);
__decorate([
    ApiProperty({ example: 3 }),
    __metadata("design:type", Number)
], CourseLearningOverviewDto.prototype, "totalLessons", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe126', nullable: true }),
    __metadata("design:type", Object)
], CourseLearningOverviewDto.prototype, "lastLessonId", void 0);
__decorate([
    ApiProperty({ example: '2026-11-02T08:00:00.000Z' }),
    __metadata("design:type", String)
], CourseLearningOverviewDto.prototype, "enrolledAt", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], CourseLearningOverviewDto.prototype, "completedAt", void 0);
__decorate([
    ApiProperty({ type: CertificateResponseDto, nullable: true }),
    __metadata("design:type", Object)
], CourseLearningOverviewDto.prototype, "certificate", void 0);
__decorate([
    ApiProperty({ type: [CurriculumChapterItemDto] }),
    __metadata("design:type", Array)
], CourseLearningOverviewDto.prototype, "chapters", void 0);
__decorate([
    ApiProperty({
        example: false,
        required: false,
        description: 'True khi Giảng viên hoặc Admin đang xem khóa học ở chế độ Xem như học viên (không lưu tiến độ vào DB)',
    }),
    __metadata("design:type", Boolean)
], CourseLearningOverviewDto.prototype, "isPreviewMode", void 0);
__decorate([
    ApiProperty({
        example: false,
        required: false,
        description: 'True khi người dùng hiện tại là Admin hoặc Giảng viên được phân công phụ trách khóa học này',
    }),
    __metadata("design:type", Boolean)
], CourseLearningOverviewDto.prototype, "canManageCourse", void 0);
export class LearnerQuizQuestionDto {
    id;
    content;
    options;
    correctOption;
    explanation;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe130' }),
    __metadata("design:type", String)
], LearnerQuizQuestionDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Thẻ nào dùng để tạo tiêu đề chính của trang HTML?' }),
    __metadata("design:type", String)
], LearnerQuizQuestionDto.prototype, "content", void 0);
__decorate([
    ApiProperty({
        type: [String],
        example: ['<div>', '<h1>', '<p>', '<span>'],
    }),
    __metadata("design:type", Array)
], LearnerQuizQuestionDto.prototype, "options", void 0);
__decorate([
    ApiProperty({
        example: 1,
        nullable: true,
        description: 'Chỉ trả về khi bài trắc nghiệm đã vượt qua (quizPassed = true)',
    }),
    __metadata("design:type", Object)
], LearnerQuizQuestionDto.prototype, "correctOption", void 0);
__decorate([
    ApiProperty({
        example: 'Thẻ <h1> đại diện cho tiêu đề cấp 1 quan trọng nhất trên trang.',
        nullable: true,
        description: 'Chỉ trả về khi bài trắc nghiệm đã vượt qua (quizPassed = true)',
    }),
    __metadata("design:type", Object)
], LearnerQuizQuestionDto.prototype, "explanation", void 0);
export class LessonLearningDetailDto {
    id;
    chapterId;
    chapterTitle;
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
    quizCount;
    requiredPassPercent;
    status;
    lastPositionSec;
    watchedSeconds;
    watchedFully;
    quizPassed;
    quizUnlocked;
    quizLockedReason;
    quizQuestions;
    previousLessonId;
    nextLessonId;
    nextLessonUnlocked;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe126' }),
    __metadata("design:type", String)
], LessonLearningDetailDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe127' }),
    __metadata("design:type", String)
], LessonLearningDetailDto.prototype, "chapterId", void 0);
__decorate([
    ApiProperty({ example: 'Chương 1: Làm quen Web' }),
    __metadata("design:type", String)
], LessonLearningDetailDto.prototype, "chapterTitle", void 0);
__decorate([
    ApiProperty({ example: '1.1 Cấu trúc một trang web' }),
    __metadata("design:type", String)
], LessonLearningDetailDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], LessonLearningDetailDto.prototype, "order", void 0);
__decorate([
    ApiProperty({ example: 'https://www.youtube.com/embed/dQw4w9WgXcQ' }),
    __metadata("design:type", String)
], LessonLearningDetailDto.prototype, "videoUrl", void 0);
__decorate([
    ApiProperty({ example: 420 }),
    __metadata("design:type", Number)
], LessonLearningDetailDto.prototype, "duration", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true }),
    __metadata("design:type", Object)
], LessonLearningDetailDto.prototype, "content", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true }),
    __metadata("design:type", Object)
], LessonLearningDetailDto.prototype, "fileUrl", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true }),
    __metadata("design:type", Object)
], LessonLearningDetailDto.prototype, "fileName", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], LessonLearningDetailDto.prototype, "note", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], LessonLearningDetailDto.prototype, "summary", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], LessonLearningDetailDto.prototype, "hasQuiz", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], LessonLearningDetailDto.prototype, "quizCount", void 0);
__decorate([
    ApiProperty({ example: 100 }),
    __metadata("design:type", Number)
], LessonLearningDetailDto.prototype, "requiredPassPercent", void 0);
__decorate([
    ApiProperty({ enum: LessonStatus, example: LessonStatus.UNLOCKED }),
    __metadata("design:type", String)
], LessonLearningDetailDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ example: 120 }),
    __metadata("design:type", Number)
], LessonLearningDetailDto.prototype, "lastPositionSec", void 0);
__decorate([
    ApiProperty({ example: 120, required: false }),
    __metadata("design:type", Number)
], LessonLearningDetailDto.prototype, "watchedSeconds", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], LessonLearningDetailDto.prototype, "watchedFully", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], LessonLearningDetailDto.prototype, "quizPassed", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], LessonLearningDetailDto.prototype, "quizUnlocked", void 0);
__decorate([
    ApiProperty({
        example: null,
        nullable: true,
    }),
    __metadata("design:type", Object)
], LessonLearningDetailDto.prototype, "quizLockedReason", void 0);
__decorate([
    ApiProperty({ type: [LearnerQuizQuestionDto] }),
    __metadata("design:type", Array)
], LessonLearningDetailDto.prototype, "quizQuestions", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], LessonLearningDetailDto.prototype, "previousLessonId", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe128', nullable: true }),
    __metadata("design:type", Object)
], LessonLearningDetailDto.prototype, "nextLessonId", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], LessonLearningDetailDto.prototype, "nextLessonUnlocked", void 0);
export class LessonProgressUpdateResponseDto {
    lessonId;
    status;
    lastPositionSec;
    watchedSeconds;
    watchedFully;
    quizPassed;
    quizUnlocked;
    unlockedNextLessonId;
    courseProgressPercent;
    enrollmentStatus;
    certificate;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe126' }),
    __metadata("design:type", String)
], LessonProgressUpdateResponseDto.prototype, "lessonId", void 0);
__decorate([
    ApiProperty({ enum: LessonStatus, example: LessonStatus.COMPLETED }),
    __metadata("design:type", String)
], LessonProgressUpdateResponseDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ example: 420 }),
    __metadata("design:type", Number)
], LessonProgressUpdateResponseDto.prototype, "lastPositionSec", void 0);
__decorate([
    ApiProperty({ example: 252, required: false }),
    __metadata("design:type", Number)
], LessonProgressUpdateResponseDto.prototype, "watchedSeconds", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], LessonProgressUpdateResponseDto.prototype, "watchedFully", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], LessonProgressUpdateResponseDto.prototype, "quizPassed", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], LessonProgressUpdateResponseDto.prototype, "quizUnlocked", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe128', nullable: true }),
    __metadata("design:type", Object)
], LessonProgressUpdateResponseDto.prototype, "unlockedNextLessonId", void 0);
__decorate([
    ApiProperty({ example: 50 }),
    __metadata("design:type", Number)
], LessonProgressUpdateResponseDto.prototype, "courseProgressPercent", void 0);
__decorate([
    ApiProperty({ enum: EnrollmentStatus, example: EnrollmentStatus.LEARNING }),
    __metadata("design:type", String)
], LessonProgressUpdateResponseDto.prototype, "enrollmentStatus", void 0);
__decorate([
    ApiProperty({ type: CertificateResponseDto, nullable: true }),
    __metadata("design:type", Object)
], LessonProgressUpdateResponseDto.prototype, "certificate", void 0);
export class QuizQuestionResultItemDto {
    questionId;
    selectedOption;
    isCorrect;
    explanation;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe130' }),
    __metadata("design:type", String)
], QuizQuestionResultItemDto.prototype, "questionId", void 0);
__decorate([
    ApiProperty({ example: 1 }),
    __metadata("design:type", Number)
], QuizQuestionResultItemDto.prototype, "selectedOption", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], QuizQuestionResultItemDto.prototype, "isCorrect", void 0);
__decorate([
    ApiProperty({
        example: 'Thẻ <h1> đại diện cho tiêu đề cấp 1 quan trọng nhất trên trang.',
        nullable: true,
        description: 'Chỉ trả lời đúng mới hiển thị giải thích vì sao đáp án đó đúng',
    }),
    __metadata("design:type", Object)
], QuizQuestionResultItemDto.prototype, "explanation", void 0);
export class SubmitQuizResponseDto {
    lessonId;
    totalQuestions;
    correctCount;
    scorePercent;
    requiredPassPercent;
    passed;
    canRetry;
    lessonStatus;
    unlockedNextLessonId;
    courseProgressPercent;
    enrollmentStatus;
    certificate;
    results;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe126' }),
    __metadata("design:type", String)
], SubmitQuizResponseDto.prototype, "lessonId", void 0);
__decorate([
    ApiProperty({ example: 2 }),
    __metadata("design:type", Number)
], SubmitQuizResponseDto.prototype, "totalQuestions", void 0);
__decorate([
    ApiProperty({ example: 2 }),
    __metadata("design:type", Number)
], SubmitQuizResponseDto.prototype, "correctCount", void 0);
__decorate([
    ApiProperty({ example: 100 }),
    __metadata("design:type", Number)
], SubmitQuizResponseDto.prototype, "scorePercent", void 0);
__decorate([
    ApiProperty({ example: 70 }),
    __metadata("design:type", Number)
], SubmitQuizResponseDto.prototype, "requiredPassPercent", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], SubmitQuizResponseDto.prototype, "passed", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], SubmitQuizResponseDto.prototype, "canRetry", void 0);
__decorate([
    ApiProperty({ enum: LessonStatus, example: LessonStatus.COMPLETED }),
    __metadata("design:type", String)
], SubmitQuizResponseDto.prototype, "lessonStatus", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe128', nullable: true }),
    __metadata("design:type", Object)
], SubmitQuizResponseDto.prototype, "unlockedNextLessonId", void 0);
__decorate([
    ApiProperty({ example: 100 }),
    __metadata("design:type", Number)
], SubmitQuizResponseDto.prototype, "courseProgressPercent", void 0);
__decorate([
    ApiProperty({ enum: EnrollmentStatus, example: EnrollmentStatus.COMPLETED }),
    __metadata("design:type", String)
], SubmitQuizResponseDto.prototype, "enrollmentStatus", void 0);
__decorate([
    ApiProperty({ type: CertificateResponseDto, nullable: true }),
    __metadata("design:type", Object)
], SubmitQuizResponseDto.prototype, "certificate", void 0);
__decorate([
    ApiProperty({ type: [QuizQuestionResultItemDto] }),
    __metadata("design:type", Array)
], SubmitQuizResponseDto.prototype, "results", void 0);
//# sourceMappingURL=enrollment-response.dto.js.map