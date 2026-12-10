import { EnrollmentStatus } from '../../../common/constants/learning.enum.js';
export declare class UpdateLessonProgressDto {
    lastPositionSec: number;
    watchedSeconds?: number;
    watchedFully?: boolean;
}
export declare class MyCoursesQueryDto {
    status?: EnrollmentStatus;
}
