import type { CourseLevel } from '../../../common/constants/course-level.constant.js';
import { CourseStatus, CourseType } from '../../../common/constants/course.enum.js';
export declare class ManageInstructorDto {
    id: string;
    fullName: string;
    avatar: string | null;
}
export declare class ManageCategoryDto {
    id: string;
    name: string;
}
export declare class ManageCoursePermissionsDto {
    canEditInfo: boolean;
    canEdit: boolean;
    canSubmit: boolean;
    canWithdraw: boolean;
    canDelete: boolean;
    canApprove: boolean;
    canReject: boolean;
    canHide: boolean;
}
export declare class ManageCourseItemDto {
    id: string;
    title: string;
    thumbnail: string | null;
    type: CourseType;
    level: CourseLevel;
    price: number;
    discountPrice: number | null;
    avgRating: number;
    totalChapters: number;
    totalLessons: number;
    totalDuration: number;
    totalStudents: number;
    instructor: ManageInstructorDto;
    category: ManageCategoryDto;
    status: CourseStatus;
    rejectReason: string | null;
    createdAt: string;
    updatedAt: string;
    permissions: ManageCoursePermissionsDto;
}
export declare class ManageReadinessDto {
    ready: boolean;
    issues: string[];
    warnings: string[];
}
export declare class ManageQuizQuestionDto {
    id: string;
    content: string;
    options: string[];
    correctOption: number;
    explanation: string;
}
export declare class ManageLessonDto {
    id: string;
    title: string;
    order: number;
    videoUrl: string;
    duration: number;
    content: string | null;
    fileUrl: string | null;
    fileName: string | null;
    note: string | null;
    summary: string | null;
    hasQuiz: boolean;
    quizQuestions: ManageQuizQuestionDto[];
}
export declare class ManageChapterDto {
    id: string;
    title: string;
    order: number;
    lessons: ManageLessonDto[];
}
export declare class ManageCourseDetailDto extends ManageCourseItemDto {
    description: string;
    targetAudience: string;
    learningOutcomes: string[];
    requirements: string;
    readiness: ManageReadinessDto;
    chapters: ManageChapterDto[];
}
export declare class ManageCourseListDto {
    items: ManageCourseItemDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class ManageInstructorOptionDto {
    id: string;
    fullName: string;
    email: string;
}
