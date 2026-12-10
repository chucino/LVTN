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
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CourseStatus, CourseType, } from '../../common/constants/course.enum.js';
import { Role } from '../../common/constants/roles.enum.js';
import { EnrollmentStatus, LessonStatus, } from '../../common/constants/learning.enum.js';
import { ManageCourseStudentsSort, ManageCourseStudentsStatusFilter, } from './dto/manage-course-students.dto.js';
import { CertificatesService } from '../certificates/certificates.service.js';
import { Course } from '../courses/schemas/course.schema.js';
import { User } from '../users/schemas/user.schema.js';
import { Enrollment, } from './schemas/enrollment.schema.js';
import { LessonProgress, } from './schemas/lesson-progress.schema.js';
import { QuizAttempt, } from './schemas/quiz-attempt.schema.js';
function isValidObjectId(id) {
    return /^[0-9a-fA-F]{24}$/.test(id);
}
function flattenOrderedLessons(course) {
    const sortedChapters = [...(course.chapters ?? [])].sort((a, b) => a.order - b.order || a._id.toString().localeCompare(b._id.toString()));
    const result = [];
    for (const chapter of sortedChapters) {
        const sortedLessons = [...(chapter.lessons ?? [])].sort((a, b) => a.order - b.order || a._id.toString().localeCompare(b._id.toString()));
        for (const lesson of sortedLessons) {
            const quizCount = lesson.quizQuestions?.length ?? 0;
            result.push({
                chapter,
                lesson,
                hasQuiz: quizCount > 0,
                quizCount,
            });
        }
    }
    return result;
}
let EnrollmentsService = class EnrollmentsService {
    enrollmentModel;
    lessonProgressModel;
    quizAttemptModel;
    courseModel;
    userModel;
    certificatesService;
    constructor(enrollmentModel, lessonProgressModel, quizAttemptModel, courseModel, userModel, certificatesService) {
        this.enrollmentModel = enrollmentModel;
        this.lessonProgressModel = lessonProgressModel;
        this.quizAttemptModel = quizAttemptModel;
        this.courseModel = courseModel;
        this.userModel = userModel;
        this.certificatesService = certificatesService;
    }
    async enrollCourse(studentId, courseId) {
        const course = await this.findApprovedCourseOrThrow(courseId);
        if (course.type === CourseType.PRO) {
            throw new ForbiddenException('Khóa học Pro yêu cầu tạo đơn hàng và hoàn tất thanh toán trước khi vào học');
        }
        const studentObjectId = new Types.ObjectId(studentId);
        const courseObjectId = new Types.ObjectId(courseId);
        const existing = await this.enrollmentModel
            .findOne({
            studentId: studentObjectId,
            courseId: courseObjectId,
        })
            .exec();
        if (existing) {
            throw new ConflictException('Bạn đã đăng ký khóa học này trước đó');
        }
        await this.initializeEnrollment(studentObjectId, courseObjectId, course);
        return this.getCourseLearning(studentId, courseId);
    }
    async createEnrollmentForCompletedOrder(studentId, courseId) {
        const course = await this.findApprovedCourseOrThrow(courseId);
        const studentObjectId = new Types.ObjectId(studentId);
        const courseObjectId = new Types.ObjectId(courseId);
        const existing = await this.enrollmentModel
            .findOne({
            studentId: studentObjectId,
            courseId: courseObjectId,
        })
            .exec();
        if (!existing) {
            await this.initializeEnrollment(studentObjectId, courseObjectId, course);
        }
        return this.getCourseLearning(studentId, courseId);
    }
    async getEnrollmentStatus(userId, courseId) {
        if (!isValidObjectId(courseId) || !isValidObjectId(userId)) {
            return {
                enrolled: false,
                enrollmentId: null,
                status: null,
                progressPercent: 0,
                lastLessonId: null,
                enrolledAt: null,
                completedAt: null,
                certificateCode: null,
            };
        }
        const enrollment = await this.enrollmentModel
            .findOne({
            studentId: new Types.ObjectId(userId),
            courseId: new Types.ObjectId(courseId),
        })
            .exec();
        if (!enrollment) {
            return {
                enrolled: false,
                enrollmentId: null,
                status: null,
                progressPercent: 0,
                lastLessonId: null,
                enrolledAt: null,
                completedAt: null,
                certificateCode: null,
            };
        }
        const cert = await this.certificatesService.findByStudentAndCourse(userId, courseId);
        return {
            enrolled: true,
            enrollmentId: enrollment._id.toString(),
            status: enrollment.status,
            progressPercent: enrollment.progressPercent,
            lastLessonId: enrollment.lastLessonId
                ? enrollment.lastLessonId.toString()
                : null,
            enrolledAt: enrollment.enrolledAt.toISOString(),
            completedAt: enrollment.completedAt
                ? enrollment.completedAt.toISOString()
                : null,
            certificateCode: cert?.certificateCode ?? null,
        };
    }
    async getMyCourses(studentId, query) {
        const filter = {
            studentId: new Types.ObjectId(studentId),
        };
        if (query.status) {
            filter.status = query.status;
        }
        const enrollments = await this.enrollmentModel
            .find(filter)
            .sort({ updatedAt: -1, enrolledAt: -1 })
            .exec();
        const items = [];
        for (const enrollment of enrollments) {
            const course = await this.courseModel
                .findById(enrollment.courseId)
                .lean()
                .exec();
            if (!course)
                continue;
            const [instructor, cert] = await Promise.all([
                this.userModel
                    .findById(course.instructorId, { fullName: 1 })
                    .lean()
                    .exec(),
                this.certificatesService.findByStudentAndCourse(studentId, enrollment.courseId),
            ]);
            items.push({
                enrollmentId: enrollment._id.toString(),
                courseId: enrollment.courseId.toString(),
                title: course.title,
                thumbnail: course.thumbnail ?? null,
                type: course.type,
                level: course.level,
                totalLessons: course.totalLessons,
                totalDuration: course.totalDuration,
                instructorName: instructor?.fullName ?? 'Giảng viên NextCode',
                status: enrollment.status,
                progressPercent: enrollment.progressPercent,
                lastLessonId: enrollment.lastLessonId
                    ? enrollment.lastLessonId.toString()
                    : null,
                enrolledAt: enrollment.enrolledAt.toISOString(),
                completedAt: enrollment.completedAt
                    ? enrollment.completedAt.toISOString()
                    : null,
                certificateCode: cert?.certificateCode ?? null,
            });
        }
        return items;
    }
    async getCourseLearning(studentId, courseId, role = Role.STUDENT) {
        if (role === Role.INSTRUCTOR || role === Role.ADMIN) {
            const { course, canManageCourse } = await this.findCourseForPreviewOrThrow(studentId, courseId, role);
            const orderedLessons = flattenOrderedLessons(course);
            if (orderedLessons.length === 0) {
                throw new BadRequestException('Khóa học này chưa có bài giảng nào để xem ở chế độ học viên');
            }
            const sortedChapters = [...(course.chapters ?? [])].sort((a, b) => a.order - b.order || a._id.toString().localeCompare(b._id.toString()));
            const chapters = sortedChapters.map((chapter) => {
                const sortedLessons = [...(chapter.lessons ?? [])].sort((a, b) => a.order - b.order ||
                    a._id.toString().localeCompare(b._id.toString()));
                return {
                    id: chapter._id.toString(),
                    title: chapter.title,
                    order: chapter.order,
                    lessons: sortedLessons.map((lesson) => {
                        const quizCount = lesson.quizQuestions?.length ?? 0;
                        return {
                            id: lesson._id.toString(),
                            title: lesson.title,
                            order: lesson.order,
                            duration: lesson.duration ?? 0,
                            hasVideo: Boolean(lesson.videoUrl?.trim()),
                            hasText: Boolean(lesson.content?.trim()),
                            hasFile: Boolean(lesson.fileUrl?.trim()),
                            hasQuiz: quizCount > 0,
                            quizCount,
                            status: LessonStatus.UNLOCKED,
                            lastPositionSec: 0,
                            watchedSeconds: lesson.duration ?? 0,
                            watchedFully: true,
                            quizPassed: false,
                        };
                    }),
                };
            });
            return {
                enrollmentId: `preview-${course._id.toString()}`,
                courseId: course._id.toString(),
                courseTitle: course.title,
                courseType: course.type,
                status: EnrollmentStatus.LEARNING,
                progressPercent: 100,
                completedLessons: orderedLessons.length,
                totalLessons: orderedLessons.length,
                lastLessonId: orderedLessons[0]?.lesson._id.toString() ?? null,
                enrolledAt: new Date().toISOString(),
                completedAt: null,
                certificate: null,
                chapters,
                isPreviewMode: true,
                canManageCourse,
            };
        }
        const { course, enrollment } = await this.findEnrollmentAndCourseOrThrow(studentId, courseId);
        const orderedLessons = flattenOrderedLessons(course);
        const progressMap = await this.ensureLessonProgressMap(enrollment, orderedLessons);
        const sortedChapters = [...(course.chapters ?? [])].sort((a, b) => a.order - b.order || a._id.toString().localeCompare(b._id.toString()));
        let completedLessons = 0;
        const chapters = sortedChapters.map((chapter) => {
            const sortedLessons = [...(chapter.lessons ?? [])].sort((a, b) => a.order - b.order || a._id.toString().localeCompare(b._id.toString()));
            return {
                id: chapter._id.toString(),
                title: chapter.title,
                order: chapter.order,
                lessons: sortedLessons.map((lesson) => {
                    const prog = progressMap.get(lesson._id.toString());
                    if (prog.status === LessonStatus.COMPLETED) {
                        completedLessons += 1;
                    }
                    const quizCount = lesson.quizQuestions?.length ?? 0;
                    return {
                        id: lesson._id.toString(),
                        title: lesson.title,
                        order: lesson.order,
                        duration: lesson.duration ?? 0,
                        hasVideo: Boolean(lesson.videoUrl?.trim()),
                        hasText: Boolean(lesson.content?.trim()),
                        hasFile: Boolean(lesson.fileUrl?.trim()),
                        hasQuiz: quizCount > 0,
                        quizCount,
                        status: prog.status,
                        lastPositionSec: prog.lastPositionSec,
                        watchedSeconds: prog.watchedSeconds ?? 0,
                        watchedFully: prog.watchedFully,
                        quizPassed: prog.quizPassed,
                    };
                }),
            };
        });
        let certificate = null;
        if (enrollment.status === EnrollmentStatus.COMPLETED) {
            certificate = await this.certificatesService.issueForEnrollment(studentId, courseId);
        }
        return {
            enrollmentId: enrollment._id.toString(),
            courseId: course._id.toString(),
            courseTitle: course.title,
            courseType: course.type,
            status: enrollment.status,
            progressPercent: enrollment.progressPercent,
            completedLessons,
            totalLessons: orderedLessons.length,
            lastLessonId: enrollment.lastLessonId
                ? enrollment.lastLessonId.toString()
                : orderedLessons[0]?.lesson._id.toString() ?? null,
            enrolledAt: enrollment.enrolledAt.toISOString(),
            completedAt: enrollment.completedAt
                ? enrollment.completedAt.toISOString()
                : null,
            certificate,
            chapters,
            isPreviewMode: false,
            canManageCourse: false,
        };
    }
    async getLessonForLearning(studentId, courseId, lessonId, role = Role.STUDENT) {
        if (!isValidObjectId(lessonId)) {
            throw new NotFoundException('Không tìm thấy bài giảng');
        }
        if (role === Role.INSTRUCTOR || role === Role.ADMIN) {
            const { course } = await this.findCourseForPreviewOrThrow(studentId, courseId, role);
            const orderedLessons = flattenOrderedLessons(course);
            const lessonIndex = orderedLessons.findIndex((entry) => entry.lesson._id.toString() === lessonId);
            if (lessonIndex === -1) {
                throw new NotFoundException('Không tìm thấy bài giảng trong khóa học này');
            }
            const entry = orderedLessons[lessonIndex];
            const quizCount = entry.quizCount;
            const hasQuiz = entry.hasQuiz;
            const requiredPassPercent = quizCount <= 1 ? 100 : 70;
            const previousEntry = lessonIndex > 0 ? orderedLessons[lessonIndex - 1] : null;
            const nextEntry = lessonIndex + 1 < orderedLessons.length
                ? orderedLessons[lessonIndex + 1]
                : null;
            return {
                id: entry.lesson._id.toString(),
                chapterId: entry.chapter._id.toString(),
                chapterTitle: entry.chapter.title,
                title: entry.lesson.title,
                order: entry.lesson.order,
                videoUrl: entry.lesson.videoUrl ?? '',
                duration: entry.lesson.duration ?? 0,
                content: entry.lesson.content ?? null,
                fileUrl: entry.lesson.fileUrl ?? null,
                fileName: entry.lesson.fileName ?? null,
                note: entry.lesson.note ?? null,
                summary: entry.lesson.summary ?? null,
                hasQuiz,
                quizCount,
                requiredPassPercent,
                status: LessonStatus.UNLOCKED,
                lastPositionSec: 0,
                watchedSeconds: entry.lesson.duration ?? 0,
                watchedFully: true,
                quizPassed: false,
                quizUnlocked: hasQuiz,
                quizLockedReason: null,
                quizQuestions: (entry.lesson.quizQuestions ?? []).map((q) => ({
                    id: q._id.toString(),
                    content: q.content,
                    options: q.options,
                    correctOption: null,
                    explanation: null,
                })),
                previousLessonId: previousEntry
                    ? previousEntry.lesson._id.toString()
                    : null,
                nextLessonId: nextEntry ? nextEntry.lesson._id.toString() : null,
                nextLessonUnlocked: Boolean(nextEntry),
            };
        }
        const { course, enrollment } = await this.findEnrollmentAndCourseOrThrow(studentId, courseId);
        const orderedLessons = flattenOrderedLessons(course);
        const progressMap = await this.ensureLessonProgressMap(enrollment, orderedLessons);
        const lessonIndex = orderedLessons.findIndex((entry) => entry.lesson._id.toString() === lessonId);
        if (lessonIndex === -1) {
            throw new NotFoundException('Không tìm thấy bài giảng trong khóa học này');
        }
        const entry = orderedLessons[lessonIndex];
        const progress = progressMap.get(lessonId);
        if (progress.status === LessonStatus.LOCKED) {
            throw new ForbiddenException('Bài học này đang bị khóa. Bạn cần hoàn thành bài học trước đó để mở khóa.');
        }
        if (enrollment.lastLessonId?.toString() !== lessonId) {
            enrollment.lastLessonId = entry.lesson._id;
            await enrollment.save();
        }
        const quizCount = entry.quizCount;
        const hasQuiz = entry.hasQuiz;
        const hasVideo = Boolean(entry.lesson.videoUrl?.trim());
        const requiredPassPercent = quizCount <= 1 ? 100 : 70;
        const quizUnlocked = hasQuiz && (!hasVideo || progress.watchedFully);
        const quizLockedReason = !hasQuiz
            ? null
            : quizUnlocked
                ? null
                : 'Vui lòng xem tối thiểu 60% thời lượng video bài giảng trước khi làm câu hỏi trắc nghiệm';
        const previousEntry = lessonIndex > 0 ? orderedLessons[lessonIndex - 1] : null;
        const nextEntry = lessonIndex + 1 < orderedLessons.length
            ? orderedLessons[lessonIndex + 1]
            : null;
        const nextProgress = nextEntry
            ? progressMap.get(nextEntry.lesson._id.toString())
            : null;
        return {
            id: entry.lesson._id.toString(),
            chapterId: entry.chapter._id.toString(),
            chapterTitle: entry.chapter.title,
            title: entry.lesson.title,
            order: entry.lesson.order,
            videoUrl: entry.lesson.videoUrl ?? '',
            duration: entry.lesson.duration ?? 0,
            content: entry.lesson.content ?? null,
            fileUrl: entry.lesson.fileUrl ?? null,
            fileName: entry.lesson.fileName ?? null,
            note: entry.lesson.note ?? null,
            summary: entry.lesson.summary ?? null,
            hasQuiz,
            quizCount,
            requiredPassPercent,
            status: progress.status,
            lastPositionSec: progress.lastPositionSec,
            watchedSeconds: progress.watchedSeconds ?? 0,
            watchedFully: progress.watchedFully,
            quizPassed: progress.quizPassed,
            quizUnlocked,
            quizLockedReason,
            quizQuestions: quizUnlocked
                ? (entry.lesson.quizQuestions ?? []).map((q) => ({
                    id: q._id.toString(),
                    content: q.content,
                    options: q.options,
                    correctOption: progress.quizPassed ? q.correctOption : null,
                    explanation: progress.quizPassed ? q.explanation : null,
                }))
                : [],
            previousLessonId: previousEntry
                ? previousEntry.lesson._id.toString()
                : null,
            nextLessonId: nextEntry ? nextEntry.lesson._id.toString() : null,
            nextLessonUnlocked: nextProgress
                ? nextProgress.status !== LessonStatus.LOCKED
                : false,
        };
    }
    async updateLessonProgress(studentId, courseId, lessonId, dto, role = Role.STUDENT) {
        if (!isValidObjectId(lessonId)) {
            throw new NotFoundException('Không tìm thấy bài giảng');
        }
        if (role === Role.INSTRUCTOR || role === Role.ADMIN) {
            const { course } = await this.findCourseForPreviewOrThrow(studentId, courseId, role);
            const orderedLessons = flattenOrderedLessons(course);
            const lessonIndex = orderedLessons.findIndex((entry) => entry.lesson._id.toString() === lessonId);
            if (lessonIndex === -1) {
                throw new NotFoundException('Không tìm thấy bài giảng trong khóa học này');
            }
            const entry = orderedLessons[lessonIndex];
            const maxDuration = entry.lesson.duration ?? 0;
            const clampedPosition = maxDuration > 0
                ? Math.min(dto.lastPositionSec, maxDuration)
                : dto.lastPositionSec;
            return {
                lessonId,
                status: LessonStatus.UNLOCKED,
                lastPositionSec: clampedPosition,
                watchedSeconds: maxDuration,
                watchedFully: true,
                quizPassed: false,
                quizUnlocked: entry.hasQuiz,
                unlockedNextLessonId: null,
                courseProgressPercent: 100,
                enrollmentStatus: EnrollmentStatus.LEARNING,
                certificate: null,
            };
        }
        const { course, enrollment } = await this.findEnrollmentAndCourseOrThrow(studentId, courseId);
        const orderedLessons = flattenOrderedLessons(course);
        const progressMap = await this.ensureLessonProgressMap(enrollment, orderedLessons);
        const lessonIndex = orderedLessons.findIndex((entry) => entry.lesson._id.toString() === lessonId);
        if (lessonIndex === -1) {
            throw new NotFoundException('Không tìm thấy bài giảng trong khóa học này');
        }
        const entry = orderedLessons[lessonIndex];
        const progress = progressMap.get(lessonId);
        if (progress.status === LessonStatus.LOCKED) {
            throw new ForbiddenException('Bài học này đang bị khóa. Bạn cần hoàn thành bài học trước đó trước.');
        }
        const maxDuration = entry.lesson.duration ?? 0;
        const clampedPosition = maxDuration > 0
            ? Math.min(dto.lastPositionSec, maxDuration)
            : dto.lastPositionSec;
        progress.lastPositionSec = clampedPosition;
        enrollment.lastLessonId = entry.lesson._id;
        const rawWatchedSeconds = dto.watchedSeconds !== undefined
            ? dto.watchedSeconds
            : (progress.watchedSeconds ?? 0);
        const clampedWatchedSeconds = maxDuration > 0
            ? Math.min(Math.max(0, rawWatchedSeconds), maxDuration)
            : Math.max(0, rawWatchedSeconds);
        progress.watchedSeconds = Math.max(progress.watchedSeconds ?? 0, clampedWatchedSeconds);
        const requiredWatchSeconds = maxDuration > 0 ? Math.ceil(maxDuration * 0.6) : 0;
        const reachedRequiredWatchTime = maxDuration <= 0 || progress.watchedSeconds >= requiredWatchSeconds;
        if (reachedRequiredWatchTime) {
            progress.watchedFully = true;
        }
        let unlockedNextLessonId = null;
        let certificate = null;
        if (progress.watchedFully && !entry.hasQuiz) {
            progress.quizPassed = true;
            const advanceResult = await this.completeLessonAndAdvance(studentId, courseId, enrollment, orderedLessons, progressMap, lessonIndex);
            unlockedNextLessonId = advanceResult.unlockedNextLessonId;
            certificate = advanceResult.certificate;
        }
        else {
            await Promise.all([progress.save(), enrollment.save()]);
            if (enrollment.status === EnrollmentStatus.COMPLETED) {
                certificate = await this.certificatesService.issueForEnrollment(studentId, courseId);
            }
        }
        return {
            lessonId,
            status: progress.status,
            lastPositionSec: progress.lastPositionSec,
            watchedSeconds: progress.watchedSeconds,
            watchedFully: progress.watchedFully,
            quizPassed: progress.quizPassed,
            quizUnlocked: entry.hasQuiz && progress.watchedFully,
            unlockedNextLessonId,
            courseProgressPercent: enrollment.progressPercent,
            enrollmentStatus: enrollment.status,
            certificate,
        };
    }
    async submitLessonQuiz(studentId, courseId, lessonId, dto, role = Role.STUDENT) {
        if (!isValidObjectId(lessonId)) {
            throw new NotFoundException('Không tìm thấy bài giảng');
        }
        if (role === Role.INSTRUCTOR || role === Role.ADMIN) {
            const { course } = await this.findCourseForPreviewOrThrow(studentId, courseId, role);
            const orderedLessons = flattenOrderedLessons(course);
            const lessonIndex = orderedLessons.findIndex((entry) => entry.lesson._id.toString() === lessonId);
            if (lessonIndex === -1) {
                throw new NotFoundException('Không tìm thấy bài giảng trong khóa học này');
            }
            const entry = orderedLessons[lessonIndex];
            const questions = entry.lesson.quizQuestions ?? [];
            if (questions.length === 0) {
                throw new BadRequestException('Bài giảng này không có câu hỏi trắc nghiệm');
            }
            const answerMap = new Map();
            for (const item of dto.answers) {
                const qId = item.questionId.toLowerCase();
                if (answerMap.has(qId)) {
                    throw new BadRequestException(`Câu hỏi ${item.questionId} bị gửi trùng lặp trong danh sách trả lời`);
                }
                answerMap.set(qId, item.selectedOption);
            }
            if (answerMap.size !== questions.length) {
                throw new BadRequestException(`Cần trả lời đầy đủ tất cả ${questions.length} câu hỏi trắc nghiệm của bài giảng`);
            }
            const results = [];
            let correctCount = 0;
            for (const question of questions) {
                const qId = question._id.toString().toLowerCase();
                const selectedOption = answerMap.get(qId);
                if (selectedOption === undefined) {
                    throw new BadRequestException(`Thiếu câu trả lời cho câu hỏi ${question._id.toString()}`);
                }
                if (selectedOption < 0 || selectedOption >= question.options.length) {
                    throw new BadRequestException(`Đáp án đã chọn cho câu hỏi ${question._id.toString()} nằm ngoài phạm vi lựa chọn`);
                }
                const isCorrect = selectedOption === question.correctOption;
                if (isCorrect) {
                    correctCount += 1;
                }
                results.push({
                    questionId: question._id.toString(),
                    selectedOption,
                    isCorrect,
                    explanation: isCorrect ? question.explanation : null,
                });
            }
            const totalQuestions = questions.length;
            const scorePercent = Math.round((correctCount / totalQuestions) * 100);
            const requiredPassPercent = totalQuestions === 1 ? 100 : 70;
            const passed = totalQuestions === 1
                ? correctCount === 1
                : correctCount / totalQuestions >= 0.7;
            const nextEntry = lessonIndex + 1 < orderedLessons.length
                ? orderedLessons[lessonIndex + 1]
                : null;
            return {
                lessonId,
                totalQuestions,
                correctCount,
                scorePercent,
                requiredPassPercent,
                passed,
                canRetry: true,
                lessonStatus: LessonStatus.UNLOCKED,
                unlockedNextLessonId: nextEntry
                    ? nextEntry.lesson._id.toString()
                    : null,
                courseProgressPercent: 100,
                enrollmentStatus: EnrollmentStatus.LEARNING,
                certificate: null,
                results,
            };
        }
        const { course, enrollment } = await this.findEnrollmentAndCourseOrThrow(studentId, courseId);
        const orderedLessons = flattenOrderedLessons(course);
        const progressMap = await this.ensureLessonProgressMap(enrollment, orderedLessons);
        const lessonIndex = orderedLessons.findIndex((entry) => entry.lesson._id.toString() === lessonId);
        if (lessonIndex === -1) {
            throw new NotFoundException('Không tìm thấy bài giảng trong khóa học này');
        }
        const entry = orderedLessons[lessonIndex];
        const progress = progressMap.get(lessonId);
        if (progress.status === LessonStatus.LOCKED) {
            throw new ForbiddenException('Bài học này đang bị khóa. Bạn cần hoàn thành bài học trước đó trước.');
        }
        const questions = entry.lesson.quizQuestions ?? [];
        if (questions.length === 0) {
            throw new BadRequestException('Bài giảng này không có câu hỏi trắc nghiệm');
        }
        const hasVideo = Boolean(entry.lesson.videoUrl?.trim());
        if (hasVideo && !progress.watchedFully) {
            throw new BadRequestException('Vui lòng xem hết video bài giảng trước khi làm câu hỏi trắc nghiệm');
        }
        const answerMap = new Map();
        for (const item of dto.answers) {
            const qId = item.questionId.toLowerCase();
            if (answerMap.has(qId)) {
                throw new BadRequestException(`Câu hỏi ${item.questionId} bị gửi trùng lặp trong danh sách trả lời`);
            }
            answerMap.set(qId, item.selectedOption);
        }
        if (answerMap.size !== questions.length) {
            throw new BadRequestException(`Cần trả lời đầy đủ tất cả ${questions.length} câu hỏi trắc nghiệm của bài giảng`);
        }
        const studentObjectId = new Types.ObjectId(studentId);
        const now = new Date();
        const attemptsToInsert = [];
        const results = [];
        let correctCount = 0;
        for (const question of questions) {
            const qId = question._id.toString().toLowerCase();
            const selectedOption = answerMap.get(qId);
            if (selectedOption === undefined) {
                throw new BadRequestException(`Thiếu câu trả lời cho câu hỏi ${question._id.toString()}`);
            }
            if (selectedOption < 0 || selectedOption >= question.options.length) {
                throw new BadRequestException(`Đáp án đã chọn cho câu hỏi ${question._id.toString()} nằm ngoài phạm vi lựa chọn`);
            }
            const isCorrect = selectedOption === question.correctOption;
            if (isCorrect) {
                correctCount += 1;
            }
            attemptsToInsert.push({
                studentId: studentObjectId,
                questionId: question._id,
                selectedOption,
                isCorrect,
                attemptedAt: now,
            });
            results.push({
                questionId: question._id.toString(),
                selectedOption,
                isCorrect,
                explanation: isCorrect ? question.explanation : null,
            });
        }
        await this.quizAttemptModel.insertMany(attemptsToInsert);
        const totalQuestions = questions.length;
        const scorePercent = Math.round((correctCount / totalQuestions) * 100);
        const requiredPassPercent = totalQuestions === 1 ? 100 : 70;
        const passed = totalQuestions === 1
            ? correctCount === 1
            : correctCount / totalQuestions >= 0.7;
        enrollment.lastLessonId = entry.lesson._id;
        let unlockedNextLessonId = null;
        let certificate = null;
        if (passed) {
            progress.watchedFully = true;
            progress.quizPassed = true;
            const advanceResult = await this.completeLessonAndAdvance(studentId, courseId, enrollment, orderedLessons, progressMap, lessonIndex);
            unlockedNextLessonId = advanceResult.unlockedNextLessonId;
            certificate = advanceResult.certificate;
        }
        else {
            await enrollment.save();
        }
        return {
            lessonId,
            totalQuestions,
            correctCount,
            scorePercent,
            requiredPassPercent,
            passed,
            canRetry: !passed,
            lessonStatus: progress.status,
            unlockedNextLessonId,
            courseProgressPercent: enrollment.progressPercent,
            enrollmentStatus: enrollment.status,
            certificate,
            results,
        };
    }
    async initializeEnrollment(studentObjectId, courseObjectId, course) {
        const orderedLessons = flattenOrderedLessons(course);
        if (orderedLessons.length === 0) {
            throw new BadRequestException('Khóa học chưa có bài giảng nào để bắt đầu học');
        }
        const firstLessonId = orderedLessons[0].lesson._id;
        const enrollment = await this.enrollmentModel.create({
            studentId: studentObjectId,
            courseId: courseObjectId,
            enrolledAt: new Date(),
            progressPercent: 0,
            status: EnrollmentStatus.LEARNING,
            completedAt: null,
            lastLessonId: firstLessonId,
        });
        const progressDocs = orderedLessons.map((entry, index) => ({
            enrollmentId: enrollment._id,
            lessonId: entry.lesson._id,
            status: index === 0 ? LessonStatus.UNLOCKED : LessonStatus.LOCKED,
            lastPositionSec: 0,
            watchedSeconds: 0,
            watchedFully: false,
            quizPassed: false,
        }));
        await this.lessonProgressModel.insertMany(progressDocs);
        return enrollment;
    }
    async completeLessonAndAdvance(studentId, courseId, enrollment, orderedLessons, progressMap, lessonIndex) {
        const currentEntry = orderedLessons[lessonIndex];
        const currentProgress = progressMap.get(currentEntry.lesson._id.toString());
        currentProgress.status = LessonStatus.COMPLETED;
        await currentProgress.save();
        let unlockedNextLessonId = null;
        const nextEntry = lessonIndex + 1 < orderedLessons.length
            ? orderedLessons[lessonIndex + 1]
            : null;
        if (nextEntry) {
            const nextProgress = progressMap.get(nextEntry.lesson._id.toString());
            if (nextProgress && nextProgress.status === LessonStatus.LOCKED) {
                nextProgress.status = LessonStatus.UNLOCKED;
                await nextProgress.save();
                unlockedNextLessonId = nextEntry.lesson._id.toString();
            }
            enrollment.lastLessonId = nextEntry.lesson._id;
        }
        const totalLessons = orderedLessons.length;
        let completedCount = 0;
        for (const entry of orderedLessons) {
            const p = progressMap.get(entry.lesson._id.toString());
            if (p?.status === LessonStatus.COMPLETED) {
                completedCount += 1;
            }
        }
        enrollment.progressPercent =
            totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 100;
        let certificate = null;
        if (completedCount === totalLessons && totalLessons > 0) {
            enrollment.progressPercent = 100;
            if (enrollment.status !== EnrollmentStatus.COMPLETED) {
                enrollment.status = EnrollmentStatus.COMPLETED;
                enrollment.completedAt = new Date();
            }
            await enrollment.save();
            certificate = await this.certificatesService.issueForEnrollment(studentId, courseId);
        }
        else {
            await enrollment.save();
        }
        return { unlockedNextLessonId, certificate };
    }
    async findApprovedCourseOrThrow(courseId) {
        if (!isValidObjectId(courseId)) {
            throw new NotFoundException('Không tìm thấy khóa học');
        }
        const course = await this.courseModel
            .findOne({
            _id: new Types.ObjectId(courseId),
            status: CourseStatus.APPROVED,
        })
            .lean()
            .exec();
        if (!course) {
            throw new NotFoundException('Khóa học không tồn tại hoặc chưa được duyệt công khai');
        }
        return course;
    }
    async findCourseForPreviewOrThrow(actorUserId, courseId, role) {
        if (!isValidObjectId(courseId)) {
            throw new NotFoundException('Không tìm thấy khóa học');
        }
        const course = await this.courseModel
            .findById(new Types.ObjectId(courseId))
            .lean()
            .exec();
        if (!course) {
            throw new NotFoundException('Không tìm thấy khóa học');
        }
        const isAdmin = role === Role.ADMIN;
        const isAssignedInstructor = role === Role.INSTRUCTOR &&
            course.instructorId?.toString() === actorUserId;
        if (isAdmin || isAssignedInstructor) {
            return {
                course: course,
                canManageCourse: true,
            };
        }
        if (role === Role.INSTRUCTOR) {
            if (course.status !== CourseStatus.APPROVED) {
                throw new ForbiddenException('Bạn chỉ có thể xem khóa học của giảng viên khác khi khóa học đó đã được xuất bản công khai');
            }
            return {
                course: course,
                canManageCourse: false,
            };
        }
        throw new ForbiddenException('Bạn không có quyền xem thử khóa học này');
    }
    async findEnrollmentAndCourseOrThrow(studentId, courseId) {
        if (!isValidObjectId(courseId)) {
            throw new NotFoundException('Không tìm thấy khóa học');
        }
        const [course, enrollment] = await Promise.all([
            this.courseModel
                .findOne({
                _id: new Types.ObjectId(courseId),
                status: CourseStatus.APPROVED,
            })
                .lean()
                .exec(),
            this.enrollmentModel
                .findOne({
                studentId: new Types.ObjectId(studentId),
                courseId: new Types.ObjectId(courseId),
            })
                .exec(),
        ]);
        if (!course) {
            throw new NotFoundException('Khóa học không tồn tại hoặc chưa được duyệt công khai');
        }
        if (!enrollment) {
            throw new ForbiddenException('Bạn chưa đăng ký khóa học này nên không thể truy cập nội dung bài giảng');
        }
        return {
            course: course,
            enrollment,
        };
    }
    async ensureLessonProgressMap(enrollment, orderedLessons) {
        const existingList = await this.lessonProgressModel
            .find({ enrollmentId: enrollment._id })
            .exec();
        const map = new Map();
        for (const item of existingList) {
            map.set(item.lessonId.toString(), item);
        }
        for (let i = 0; i < orderedLessons.length; i += 1) {
            const lessonId = orderedLessons[i].lesson._id;
            const key = lessonId.toString();
            if (!map.has(key)) {
                const prevEntry = i > 0 ? orderedLessons[i - 1] : null;
                const prevProgress = prevEntry
                    ? map.get(prevEntry.lesson._id.toString())
                    : null;
                const shouldUnlock = i === 0 || prevProgress?.status === LessonStatus.COMPLETED;
                const created = await this.lessonProgressModel.create({
                    enrollmentId: enrollment._id,
                    lessonId,
                    status: shouldUnlock ? LessonStatus.UNLOCKED : LessonStatus.LOCKED,
                    lastPositionSec: 0,
                    watchedSeconds: 0,
                    watchedFully: false,
                    quizPassed: false,
                });
                map.set(key, created);
            }
        }
        return map;
    }
    async getCourseStudentsForManager(courseId, actor, query) {
        if (!isValidObjectId(courseId)) {
            throw new BadRequestException('Mã khóa học không hợp lệ');
        }
        const course = await this.courseModel.findById(courseId).exec();
        if (!course) {
            throw new NotFoundException('Không tìm thấy khóa học');
        }
        if (actor.role === Role.INSTRUCTOR) {
            if (course.instructorId.toString() !== actor.userId) {
                throw new ForbiddenException('Bạn không có quyền quản lý học viên của khóa học này');
            }
        }
        else if (actor.role !== Role.ADMIN) {
            throw new ForbiddenException('Chỉ giảng viên hoặc quản trị viên được xem danh sách học viên');
        }
        const courseObjectId = new Types.ObjectId(courseId);
        const summaryAgg = await this.enrollmentModel
            .aggregate([
            { $match: { courseId: courseObjectId } },
            {
                $group: {
                    _id: null,
                    totalStudents: { $sum: 1 },
                    completedStudents: {
                        $sum: {
                            $cond: [{ $eq: ['$status', EnrollmentStatus.COMPLETED] }, 1, 0],
                        },
                    },
                    learningStudents: {
                        $sum: {
                            $cond: [{ $eq: ['$status', EnrollmentStatus.LEARNING] }, 1, 0],
                        },
                    },
                    avgProgress: { $avg: '$progressPercent' },
                },
            },
        ])
            .exec();
        const summary = {
            totalStudents: summaryAgg[0]?.totalStudents ?? 0,
            completedStudents: summaryAgg[0]?.completedStudents ?? 0,
            learningStudents: summaryAgg[0]?.learningStudents ?? 0,
            avgProgress: summaryAgg[0]?.avgProgress != null
                ? Math.round(summaryAgg[0].avgProgress * 10) / 10
                : 0,
        };
        const matchFilter = { courseId: courseObjectId };
        if (query.status && query.status !== ManageCourseStudentsStatusFilter.ALL) {
            matchFilter.status = query.status;
        }
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const skip = (page - 1) * limit;
        let sortStage = { enrolledAt: -1 };
        if (query.sort === ManageCourseStudentsSort.OLDEST) {
            sortStage = { enrolledAt: 1 };
        }
        else if (query.sort === ManageCourseStudentsSort.PROGRESS_DESC) {
            sortStage = { progressPercent: -1, enrolledAt: -1 };
        }
        else if (query.sort === ManageCourseStudentsSort.PROGRESS_ASC) {
            sortStage = { progressPercent: 1, enrolledAt: -1 };
        }
        const searchKeyword = query.search?.trim();
        const searchMatch = searchKeyword
            ? {
                $or: [
                    { 'student.fullName': { $regex: searchKeyword, $options: 'i' } },
                    { 'student.email': { $regex: searchKeyword, $options: 'i' } },
                ],
            }
            : {};
        const [facetResult] = await this.enrollmentModel
            .aggregate([
            { $match: matchFilter },
            {
                $lookup: {
                    from: 'users',
                    localField: 'studentId',
                    foreignField: '_id',
                    as: 'studentDoc',
                },
            },
            { $unwind: '$studentDoc' },
            {
                $addFields: {
                    student: {
                        _id: '$studentDoc._id',
                        fullName: '$studentDoc.fullName',
                        email: '$studentDoc.email',
                        avatar: '$studentDoc.avatar',
                    },
                },
            },
            ...(searchKeyword ? [{ $match: searchMatch }] : []),
            {
                $facet: {
                    items: [
                        { $sort: sortStage },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $lookup: {
                                from: 'certificates',
                                let: { studentId: '$studentId', courseId: '$courseId' },
                                pipeline: [
                                    {
                                        $match: {
                                            $expr: {
                                                $and: [
                                                    { $eq: ['$studentId', '$$studentId'] },
                                                    { $eq: ['$courseId', '$$courseId'] },
                                                ],
                                            },
                                        },
                                    },
                                    { $project: { certificateCode: 1 } },
                                ],
                                as: 'certDocs',
                            },
                        },
                        {
                            $project: {
                                enrollmentId: { $toString: '$_id' },
                                student: {
                                    id: { $toString: '$student._id' },
                                    fullName: '$student.fullName',
                                    email: '$student.email',
                                    avatar: '$student.avatar',
                                },
                                enrolledAt: '$enrolledAt',
                                progressPercent: '$progressPercent',
                                status: '$status',
                                completedAt: '$completedAt',
                                certificateCode: {
                                    $arrayElemAt: ['$certDocs.certificateCode', 0],
                                },
                            },
                        },
                    ],
                    totalCount: [{ $count: 'count' }],
                },
            },
        ])
            .exec();
        const total = facetResult?.totalCount?.[0]?.count ?? 0;
        const items = (facetResult?.items ?? []).map((item) => ({
            enrollmentId: item.enrollmentId,
            student: {
                id: item.student.id,
                fullName: item.student.fullName,
                email: item.student.email,
                avatar: item.student.avatar ?? null,
            },
            enrolledAt: new Date(item.enrolledAt).toISOString(),
            progressPercent: item.progressPercent,
            status: item.status,
            completedAt: item.completedAt
                ? new Date(item.completedAt).toISOString()
                : null,
            certificateCode: item.certificateCode ?? null,
        }));
        return {
            course: {
                id: course._id.toString(),
                title: course.title,
                type: course.type,
                status: course.status,
            },
            summary,
            items,
            total,
            page,
            limit,
            totalPages: total === 0 ? 0 : Math.ceil(total / limit),
        };
    }
};
EnrollmentsService = __decorate([
    Injectable(),
    __param(0, InjectModel(Enrollment.name)),
    __param(1, InjectModel(LessonProgress.name)),
    __param(2, InjectModel(QuizAttempt.name)),
    __param(3, InjectModel(Course.name)),
    __param(4, InjectModel(User.name)),
    __metadata("design:paramtypes", [Model,
        Model,
        Model,
        Model,
        Model,
        CertificatesService])
], EnrollmentsService);
export { EnrollmentsService };
//# sourceMappingURL=enrollments.service.js.map