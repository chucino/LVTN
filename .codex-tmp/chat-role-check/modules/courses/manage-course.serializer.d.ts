import { Types } from 'mongoose';
import { CourseStatus } from '../../common/constants/course.enum.js';
import { ManageCourseDetailDto, ManageCourseItemDto, ManageCoursePermissionsDto } from './dto/manage-course-response.dto.js';
import { Course } from './schemas/course.schema.js';
export interface ManageCourseActor {
    userId: string;
    role: string;
}
export interface ManageCourseItemAggregateRecord extends Pick<Course, 'title' | 'thumbnail' | 'type' | 'level' | 'price' | 'discountPrice' | 'avgRating' | 'totalChapters' | 'totalLessons' | 'totalDuration' | 'status' | 'rejectReason' | 'createdAt' | 'updatedAt' | 'categoryId'> {
    _id: Types.ObjectId | string;
    instructorId: Types.ObjectId;
    categoryId: Types.ObjectId | null;
    instructor: {
        _id: Types.ObjectId | string;
        fullName: string;
        avatar: string | null;
    };
    category?: {
        _id?: Types.ObjectId | string;
        name?: string;
    } | null;
    totalStudents?: number;
}
export interface ManageCourseAggregateRecord extends ManageCourseItemAggregateRecord, Pick<Course, 'description' | 'targetAudience' | 'learningOutcomes' | 'requirements' | 'chapters'> {
}
export declare function getManageCoursePermissions(status: CourseStatus, instructorId: Types.ObjectId | string, actor: ManageCourseActor): ManageCoursePermissionsDto;
export declare function serializeManageCourseItem(course: ManageCourseItemAggregateRecord, actor: ManageCourseActor): ManageCourseItemDto;
export declare function serializeManageCourseDetail(course: ManageCourseAggregateRecord, actor: ManageCourseActor): ManageCourseDetailDto;
