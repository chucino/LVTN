import { Model } from 'mongoose';
import { Role } from '../../common/constants/roles.enum.js';
import { ManageCourseStudentsQueryDto, ManageCourseStudentsResponseDto } from './dto/manage-course-students.dto.js';
import { CertificatesService } from '../certificates/certificates.service.js';
import { Course } from '../courses/schemas/course.schema.js';
import { User } from '../users/schemas/user.schema.js';
import { CourseLearningOverviewDto, EnrollmentStatusResponseDto, LessonLearningDetailDto, LessonProgressUpdateResponseDto, MyEnrolledCourseItemDto, SubmitQuizResponseDto } from './dto/enrollment-response.dto.js';
import { SubmitQuizDto } from './dto/submit-quiz.dto.js';
import { MyCoursesQueryDto, UpdateLessonProgressDto } from './dto/update-lesson-progress.dto.js';
import { EnrollmentDocument } from './schemas/enrollment.schema.js';
import { LessonProgressDocument } from './schemas/lesson-progress.schema.js';
import { QuizAttemptDocument } from './schemas/quiz-attempt.schema.js';
export declare class EnrollmentsService {
    private readonly enrollmentModel;
    private readonly lessonProgressModel;
    private readonly quizAttemptModel;
    private readonly courseModel;
    private readonly userModel;
    private readonly certificatesService;
    constructor(enrollmentModel: Model<EnrollmentDocument>, lessonProgressModel: Model<LessonProgressDocument>, quizAttemptModel: Model<QuizAttemptDocument>, courseModel: Model<Course>, userModel: Model<User>, certificatesService: CertificatesService);
    enrollCourse(studentId: string, courseId: string): Promise<CourseLearningOverviewDto>;
    createEnrollmentForCompletedOrder(studentId: string, courseId: string): Promise<CourseLearningOverviewDto>;
    getEnrollmentStatus(userId: string, courseId: string): Promise<EnrollmentStatusResponseDto>;
    getMyCourses(studentId: string, query: MyCoursesQueryDto): Promise<MyEnrolledCourseItemDto[]>;
    getCourseLearning(studentId: string, courseId: string, role?: Role | string): Promise<CourseLearningOverviewDto>;
    getLessonForLearning(studentId: string, courseId: string, lessonId: string, role?: Role | string): Promise<LessonLearningDetailDto>;
    updateLessonProgress(studentId: string, courseId: string, lessonId: string, dto: UpdateLessonProgressDto, role?: Role | string): Promise<LessonProgressUpdateResponseDto>;
    submitLessonQuiz(studentId: string, courseId: string, lessonId: string, dto: SubmitQuizDto, role?: Role | string): Promise<SubmitQuizResponseDto>;
    private initializeEnrollment;
    private completeLessonAndAdvance;
    private findApprovedCourseOrThrow;
    private findCourseForPreviewOrThrow;
    private findEnrollmentAndCourseOrThrow;
    private ensureLessonProgressMap;
    getCourseStudentsForManager(courseId: string, actor: {
        userId: string;
        role: Role | string;
    }, query: ManageCourseStudentsQueryDto): Promise<ManageCourseStudentsResponseDto>;
}
