import { Model, Types } from 'mongoose';
import { CourseQueryDto } from './dto/course-query.dto.js';
import { CategoryResponseDto, CourseCardResponseDto, CourseDetailResponseDto, CourseListResponseDto } from './dto/course-response.dto.js';
import { FeaturedQueryDto } from './dto/featured-query.dto.js';
import { Category } from './schemas/category.schema.js';
import { Course } from './schemas/course.schema.js';
export declare class CoursesService {
    private readonly courseModel;
    private readonly categoryModel;
    constructor(courseModel: Model<Course>, categoryModel: Model<Category>);
    getCategories(): Promise<CategoryResponseDto[]>;
    getCourses(query: CourseQueryDto): Promise<CourseListResponseDto>;
    getFeaturedCourses(query: FeaturedQueryDto): Promise<CourseCardResponseDto[]>;
    getCourseById(id: string): Promise<CourseDetailResponseDto>;
    recalculateTotals(courseId: string | Types.ObjectId): Promise<Pick<Course, 'totalChapters' | 'totalLessons' | 'totalDuration'>>;
}
