import { Types } from 'mongoose';
import { CourseCardResponseDto, CourseDetailResponseDto } from '../dto/course-response.dto.js';
import { CourseLevel } from '../../../common/constants/course-level.constant.js';
import { CourseType } from '../../../common/constants/course.enum.js';
export interface CourseAggregateRecord {
    _id: Types.ObjectId | string;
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
    instructor: {
        _id: Types.ObjectId | string;
        fullName: string;
        avatar: string | null;
    };
    category?: {
        _id?: Types.ObjectId | string;
        name?: string;
    } | null;
}
interface LessonAggregateRecord {
    _id: Types.ObjectId | string;
    title: string;
    order: number;
    duration: number;
    hasQuiz: boolean;
}
interface ChapterAggregateRecord {
    _id: Types.ObjectId | string;
    title: string;
    order: number;
    lessons: LessonAggregateRecord[];
}
export interface CourseDetailAggregateRecord extends CourseAggregateRecord {
    description: string;
    targetAudience: string;
    learningOutcomes: string[];
    requirements: string;
    chapters: ChapterAggregateRecord[];
}
export declare function serializeCourseCard(course: CourseAggregateRecord): CourseCardResponseDto;
export declare function serializeCourseDetail(course: CourseDetailAggregateRecord): CourseDetailResponseDto;
export {};
