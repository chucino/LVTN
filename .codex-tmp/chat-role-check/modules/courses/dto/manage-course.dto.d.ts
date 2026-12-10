import { COURSE_LEVELS } from '../../../common/constants/course-level.constant.js';
import { CourseStatus, CourseType } from '../../../common/constants/course.enum.js';
export declare const LOCAL_COURSE_THUMBNAIL_PATTERN: RegExp;
export declare const LOCAL_LESSON_VIDEO_PATTERN: RegExp;
export declare const LOCAL_LESSON_FILE_PATTERN: RegExp;
export declare function extractYouTubeVideoId(raw: string): string | null;
export declare function buildCanonicalYouTubeIframe(videoId: string): string;
export declare function isYouTubeIframeInput(raw: string): boolean;
export declare enum ManageCourseSort {
    UPDATED_DESC = "updated_desc",
    NEWEST = "newest",
    TITLE_ASC = "title_asc"
}
export declare class ManageCourseQueryDto {
    keyword?: string;
    status?: CourseStatus;
    type?: CourseType;
    categoryId?: string;
    instructorId?: string;
    sort: ManageCourseSort;
    page: number;
    limit: number;
}
export declare class CreateManageCourseDto {
    title: string;
    description: string;
    type: CourseType;
    level: (typeof COURSE_LEVELS)[number];
    categoryId?: string | null;
    targetAudience?: string;
    learningOutcomes?: string[];
    requirements?: string;
    price: number;
    discountPrice?: number | null;
    thumbnail?: string | null;
    instructorId?: string;
}
declare const UpdateManageCourseDto_base: import("@nestjs/common").Type<Partial<CreateManageCourseDto>>;
export declare class UpdateManageCourseDto extends UpdateManageCourseDto_base {
}
export declare class RejectManageCourseDto {
    reason: string;
}
export declare class CreateChapterDto {
    title: string;
}
declare const UpdateChapterDto_base: import("@nestjs/common").Type<Partial<CreateChapterDto>>;
export declare class UpdateChapterDto extends UpdateChapterDto_base {
}
export declare class ReorderChaptersDto {
    chapterIds: string[];
}
export declare class CreateLessonDto {
    title: string;
    videoUrl?: string;
    duration?: number;
    content?: string | null;
    fileUrl?: string | null;
    fileName?: string | null;
    note?: string | null;
    summary?: string | null;
}
declare const UpdateLessonDto_base: import("@nestjs/common").Type<Partial<CreateLessonDto>>;
export declare class UpdateLessonDto extends UpdateLessonDto_base {
}
export declare class ReorderLessonsDto {
    lessonIds: string[];
}
export declare class CreateQuizQuestionDto {
    content: string;
    options: string[];
    correctOption: number;
    explanation: string;
}
declare const UpdateQuizQuestionDto_base: import("@nestjs/common").Type<Partial<CreateQuizQuestionDto>>;
export declare class UpdateQuizQuestionDto extends UpdateQuizQuestionDto_base {
}
export declare class ManageCourseIdParamsDto {
    id: string;
}
export declare class CourseParamsDto {
    courseId: string;
}
export declare class ChapterParamsDto extends CourseParamsDto {
    chapterId: string;
}
export declare class LessonParamsDto extends ChapterParamsDto {
    lessonId: string;
}
export declare class QuizQuestionParamsDto extends LessonParamsDto {
    questionId: string;
}
export {};
