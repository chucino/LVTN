import { ChapterParamsDto, CourseParamsDto, CreateChapterDto, CreateLessonDto, CreateManageCourseDto, CreateQuizQuestionDto, LessonParamsDto, ManageCourseIdParamsDto, ManageCourseQueryDto, QuizQuestionParamsDto, RejectManageCourseDto, ReorderChaptersDto, ReorderLessonsDto, UpdateChapterDto, UpdateLessonDto, UpdateManageCourseDto, UpdateQuizQuestionDto } from './dto/manage-course.dto.js';
import { ManageCourseDetailDto, ManageCourseListDto, ManageInstructorOptionDto } from './dto/manage-course-response.dto.js';
import { CourseManageService } from './course-manage.service.js';
import type { ManageCourseActor } from './manage-course.serializer.js';
export declare class CourseManageController {
    private readonly courseManageService;
    constructor(courseManageService: CourseManageService);
    listCourses(query: ManageCourseQueryDto, actor: ManageCourseActor): Promise<ManageCourseListDto>;
    createCourse(input: CreateManageCourseDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    getCourse(params: ManageCourseIdParamsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    updateCourse(params: ManageCourseIdParamsDto, input: UpdateManageCourseDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    deleteCourse(params: ManageCourseIdParamsDto, actor: ManageCourseActor): Promise<{
        message: string;
    }>;
    submitCourse(params: ManageCourseIdParamsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    withdrawCourse(params: ManageCourseIdParamsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    approveCourse(params: ManageCourseIdParamsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    rejectCourse(params: ManageCourseIdParamsDto, input: RejectManageCourseDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    hideCourse(params: ManageCourseIdParamsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    getInstructors(actor: ManageCourseActor): Promise<ManageInstructorOptionDto[]>;
    addChapter(params: CourseParamsDto, input: CreateChapterDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    reorderChapters(params: CourseParamsDto, input: ReorderChaptersDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    updateChapter(params: ChapterParamsDto, input: UpdateChapterDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    deleteChapter(params: ChapterParamsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    addLesson(params: ChapterParamsDto, input: CreateLessonDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    reorderLessons(params: ChapterParamsDto, input: ReorderLessonsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    updateLesson(params: LessonParamsDto, input: UpdateLessonDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    deleteLesson(params: LessonParamsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    addQuizQuestion(params: LessonParamsDto, input: CreateQuizQuestionDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    updateQuizQuestion(params: QuizQuestionParamsDto, input: UpdateQuizQuestionDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
    deleteQuizQuestion(params: QuizQuestionParamsDto, actor: ManageCourseActor): Promise<ManageCourseDetailDto>;
}
