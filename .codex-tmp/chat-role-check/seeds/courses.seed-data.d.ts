import { CourseStatus, CourseType } from '../common/constants/course.enum.js';
import { CourseLevel } from '../common/constants/course-level.constant.js';
export interface SeedChapter {
    title: string;
    lessons: [string, string, string];
}
export interface SeedCourse {
    title: string;
    description: string;
    type: CourseType;
    level: CourseLevel;
    targetAudience: string;
    learningOutcomes: string[];
    requirements: string;
    price: number;
    discountPrice: number | null;
    avgRating: number;
    status: CourseStatus;
    categoryName: string;
    instructorEmail: string;
    chapters: SeedChapter[];
}
export declare const SEED_CATEGORIES: string[];
export declare const SEED_INSTRUCTORS: {
    email: string;
    fullName: string;
}[];
export declare const SEED_COURSES: SeedCourse[];
