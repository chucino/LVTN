import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { CourseLearningOverviewDto, EnrollmentStatusResponseDto, LessonLearningDetailDto, LessonProgressUpdateResponseDto, MyEnrolledCourseItemDto, SubmitQuizResponseDto } from './dto/enrollment-response.dto.js';
import { ManageCourseStudentsQueryDto, ManageCourseStudentsResponseDto } from './dto/manage-course-students.dto.js';
import { SubmitQuizDto } from './dto/submit-quiz.dto.js';
import { MyCoursesQueryDto, UpdateLessonProgressDto } from './dto/update-lesson-progress.dto.js';
import { EnrollmentsService } from './enrollments.service.js';
export declare class EnrollmentsController {
    private readonly enrollmentsService;
    constructor(enrollmentsService: EnrollmentsService);
    enrollCourse(courseId: string, user: CurrentUserData): Promise<CourseLearningOverviewDto>;
    getEnrollmentStatus(courseId: string, user: CurrentUserData): Promise<EnrollmentStatusResponseDto>;
    getMyCourses(query: MyCoursesQueryDto, user: CurrentUserData): Promise<MyEnrolledCourseItemDto[]>;
    getCourseLearning(courseId: string, user: CurrentUserData): Promise<CourseLearningOverviewDto>;
    getLessonForLearning(courseId: string, lessonId: string, user: CurrentUserData): Promise<LessonLearningDetailDto>;
    updateLessonProgress(courseId: string, lessonId: string, dto: UpdateLessonProgressDto, user: CurrentUserData): Promise<LessonProgressUpdateResponseDto>;
    submitLessonQuiz(courseId: string, lessonId: string, dto: SubmitQuizDto, user: CurrentUserData): Promise<SubmitQuizResponseDto>;
    getCourseStudents(courseId: string, query: ManageCourseStudentsQueryDto, user: CurrentUserData): Promise<ManageCourseStudentsResponseDto>;
}
