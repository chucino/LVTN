import { COURSE_LEVELS } from '../../../common/constants/course-level.constant.js';
import { CourseType } from '../../../common/constants/course.enum.js';
export declare enum CourseSort {
    NEWEST = "newest",
    PRICE_ASC = "price_asc",
    PRICE_DESC = "price_desc",
    RATING_DESC = "rating_desc"
}
export declare class CourseQueryDto {
    keyword?: string;
    type?: CourseType;
    categoryId?: string;
    level?: (typeof COURSE_LEVELS)[number];
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    sort: CourseSort;
    page: number;
    limit: number;
}
