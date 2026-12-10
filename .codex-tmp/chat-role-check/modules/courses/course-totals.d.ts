import { Model, Types } from 'mongoose';
import { Course } from './schemas/course.schema.js';
export declare function recalculateCourseTotals(courseModel: Model<Course>, courseId: string | Types.ObjectId): Promise<Pick<Course, 'totalChapters' | 'totalLessons' | 'totalDuration'>>;
