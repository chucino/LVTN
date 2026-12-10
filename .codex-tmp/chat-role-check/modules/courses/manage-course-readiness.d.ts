import { Course } from './schemas/course.schema.js';
import { ManageReadinessDto } from './dto/manage-course-response.dto.js';
export declare function getCourseReadiness(course: Pick<Course, 'title' | 'description' | 'type' | 'level' | 'categoryId' | 'targetAudience' | 'learningOutcomes' | 'requirements' | 'price' | 'discountPrice' | 'chapters'>): ManageReadinessDto;
