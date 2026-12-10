import { CourseQueryDto } from './dto/course-query.dto.js';
import { CategoryResponseDto, CourseCardResponseDto, CourseDetailResponseDto, CourseListResponseDto } from './dto/course-response.dto.js';
import { FeaturedQueryDto } from './dto/featured-query.dto.js';
import { CoursesService } from './courses.service.js';
export declare class CoursesController {
    private readonly coursesService;
    constructor(coursesService: CoursesService);
    getCategories(): Promise<CategoryResponseDto[]>;
    getCourses(query: CourseQueryDto): Promise<CourseListResponseDto>;
    getFeaturedCourses(query: FeaturedQueryDto): Promise<CourseCardResponseDto[]>;
    getCourseById(id: string): Promise<CourseDetailResponseDto>;
}
