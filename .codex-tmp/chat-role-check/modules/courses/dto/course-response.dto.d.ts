import { COURSE_LEVELS } from '../../../common/constants/course-level.constant.js';
import { CourseType } from '../../../common/constants/course.enum.js';
export declare class InstructorCourseResponseDto {
    id: string;
    fullName: string;
    avatar: string | null;
}
export declare class CategoryCourseResponseDto {
    id: string;
    name: string;
}
export declare class CourseCardResponseDto {
    id: string;
    title: string;
    thumbnail: string | null;
    type: CourseType;
    level: (typeof COURSE_LEVELS)[number];
    price: number;
    discountPrice: number | null;
    avgRating: number;
    totalChapters: number;
    totalLessons: number;
    totalDuration: number;
    instructor: InstructorCourseResponseDto;
    category: CategoryCourseResponseDto;
}
export declare class CourseListResponseDto {
    items: CourseCardResponseDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class LessonPublicResponseDto {
    id: string;
    title: string;
    order: number;
    duration: number;
    hasQuiz: boolean;
}
export declare class ChapterPublicResponseDto {
    id: string;
    title: string;
    order: number;
    lessons: LessonPublicResponseDto[];
}
export declare class CourseDetailResponseDto extends CourseCardResponseDto {
    description: string;
    targetAudience: string;
    learningOutcomes: string[];
    requirements: string;
    chapters: ChapterPublicResponseDto[];
}
export declare class CategoryResponseDto {
    id: string;
    name: string;
}
