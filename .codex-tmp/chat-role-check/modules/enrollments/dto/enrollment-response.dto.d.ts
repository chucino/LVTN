import { CourseType } from '../../../common/constants/course.enum.js';
import { EnrollmentStatus, LessonStatus } from '../../../common/constants/learning.enum.js';
import { CertificateResponseDto } from '../../certificates/dto/certificate-response.dto.js';
export declare class EnrollmentStatusResponseDto {
    enrolled: boolean;
    enrollmentId: string | null;
    status: EnrollmentStatus | null;
    progressPercent: number;
    lastLessonId: string | null;
    enrolledAt: string | null;
    completedAt: string | null;
    certificateCode: string | null;
}
export declare class MyEnrolledCourseItemDto {
    enrollmentId: string;
    courseId: string;
    title: string;
    thumbnail: string | null;
    type: CourseType;
    level: string;
    totalLessons: number;
    totalDuration: number;
    instructorName: string;
    status: EnrollmentStatus;
    progressPercent: number;
    lastLessonId: string | null;
    enrolledAt: string;
    completedAt: string | null;
    certificateCode: string | null;
}
export declare class CurriculumLessonItemDto {
    id: string;
    title: string;
    order: number;
    duration: number;
    hasVideo?: boolean;
    hasText?: boolean;
    hasFile?: boolean;
    hasQuiz: boolean;
    quizCount: number;
    status: LessonStatus;
    lastPositionSec: number;
    watchedSeconds?: number;
    watchedFully: boolean;
    quizPassed: boolean;
}
export declare class CurriculumChapterItemDto {
    id: string;
    title: string;
    order: number;
    lessons: CurriculumLessonItemDto[];
}
export declare class CourseLearningOverviewDto {
    enrollmentId: string;
    courseId: string;
    courseTitle: string;
    courseType: CourseType;
    status: EnrollmentStatus;
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
    lastLessonId: string | null;
    enrolledAt: string;
    completedAt: string | null;
    certificate: CertificateResponseDto | null;
    chapters: CurriculumChapterItemDto[];
    isPreviewMode?: boolean;
    canManageCourse?: boolean;
}
export declare class LearnerQuizQuestionDto {
    id: string;
    content: string;
    options: string[];
    correctOption: number | null;
    explanation: string | null;
}
export declare class LessonLearningDetailDto {
    id: string;
    chapterId: string;
    chapterTitle: string;
    title: string;
    order: number;
    videoUrl: string;
    duration: number;
    content?: string | null;
    fileUrl?: string | null;
    fileName?: string | null;
    note: string | null;
    summary: string | null;
    hasQuiz: boolean;
    quizCount: number;
    requiredPassPercent: number;
    status: LessonStatus;
    lastPositionSec: number;
    watchedSeconds?: number;
    watchedFully: boolean;
    quizPassed: boolean;
    quizUnlocked: boolean;
    quizLockedReason: string | null;
    quizQuestions: LearnerQuizQuestionDto[];
    previousLessonId: string | null;
    nextLessonId: string | null;
    nextLessonUnlocked: boolean;
}
export declare class LessonProgressUpdateResponseDto {
    lessonId: string;
    status: LessonStatus;
    lastPositionSec: number;
    watchedSeconds?: number;
    watchedFully: boolean;
    quizPassed: boolean;
    quizUnlocked: boolean;
    unlockedNextLessonId: string | null;
    courseProgressPercent: number;
    enrollmentStatus: EnrollmentStatus;
    certificate: CertificateResponseDto | null;
}
export declare class QuizQuestionResultItemDto {
    questionId: string;
    selectedOption: number;
    isCorrect: boolean;
    explanation: string | null;
}
export declare class SubmitQuizResponseDto {
    lessonId: string;
    totalQuestions: number;
    correctCount: number;
    scorePercent: number;
    requiredPassPercent: number;
    passed: boolean;
    canRetry: boolean;
    lessonStatus: LessonStatus;
    unlockedNextLessonId: string | null;
    courseProgressPercent: number;
    enrollmentStatus: EnrollmentStatus;
    certificate: CertificateResponseDto | null;
    results: QuizQuestionResultItemDto[];
}
