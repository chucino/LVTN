import { EnrollmentStatus } from '../../../common/constants/learning.enum.js';
export declare enum ManageCourseStudentsStatusFilter {
    ALL = "ALL",
    LEARNING = "LEARNING",
    COMPLETED = "COMPLETED"
}
export declare enum ManageCourseStudentsSort {
    NEWEST = "NEWEST",
    OLDEST = "OLDEST",
    PROGRESS_DESC = "PROGRESS_DESC",
    PROGRESS_ASC = "PROGRESS_ASC"
}
export declare class ManageCourseStudentsQueryDto {
    page: number;
    limit: number;
    search?: string;
    status?: ManageCourseStudentsStatusFilter;
    sort?: ManageCourseStudentsSort;
}
export declare class ManageStudentProfileDto {
    id: string;
    fullName: string;
    email: string;
    avatar: string | null;
}
export declare class ManageCourseStudentItemDto {
    enrollmentId: string;
    student: ManageStudentProfileDto;
    enrolledAt: string;
    progressPercent: number;
    status: EnrollmentStatus;
    completedAt: string | null;
    certificateCode: string | null;
}
export declare class ManageCourseStudentSummaryDto {
    totalStudents: number;
    learningStudents: number;
    completedStudents: number;
    avgProgress: number;
}
export declare class ManageCourseStudentsCourseInfoDto {
    id: string;
    title: string;
    type: string;
    status: string;
}
export declare class ManageCourseStudentsResponseDto {
    course: ManageCourseStudentsCourseInfoDto;
    summary: ManageCourseStudentSummaryDto;
    items: ManageCourseStudentItemDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
