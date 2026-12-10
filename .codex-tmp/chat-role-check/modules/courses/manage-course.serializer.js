import { Role } from '../../common/constants/roles.enum.js';
import { CourseStatus } from '../../common/constants/course.enum.js';
import { getCourseReadiness } from './manage-course-readiness.js';
function idToString(id) {
    return typeof id === 'string' ? id : id.toString();
}
function toIsoDate(value) {
    return value ? new Date(value).toISOString() : new Date(0).toISOString();
}
export function getManageCoursePermissions(status, instructorId, actor) {
    const isAdmin = actor.role === Role.ADMIN;
    const isOwner = actor.role === Role.INSTRUCTOR &&
        idToString(instructorId).toLowerCase() === actor.userId.toLowerCase();
    const canManageOwn = isAdmin || isOwner;
    return {
        canEditInfo: isAdmin,
        canEdit: isAdmin || (isOwner && [CourseStatus.DRAFT, CourseStatus.APPROVED].includes(status)),
        canSubmit: canManageOwn && status === CourseStatus.DRAFT,
        canWithdraw: canManageOwn && status === CourseStatus.PENDING,
        canDelete: (isAdmin && status === CourseStatus.DRAFT) ||
            (isAdmin && status === CourseStatus.HIDDEN),
        canApprove: isAdmin && [CourseStatus.PENDING, CourseStatus.HIDDEN].includes(status),
        canReject: isAdmin && status === CourseStatus.PENDING,
        canHide: isAdmin && status === CourseStatus.APPROVED,
    };
}
function serializeInstructor(instructor) {
    return {
        id: idToString(instructor._id),
        fullName: instructor.fullName,
        avatar: instructor.avatar ?? null,
    };
}
function serializeQuizQuestion(question) {
    return {
        id: idToString(question._id),
        content: question.content,
        options: [...question.options],
        correctOption: question.correctOption,
        explanation: question.explanation,
    };
}
function serializeChapter(chapter) {
    return {
        id: chapter._id.toString(),
        title: chapter.title,
        order: chapter.order,
        lessons: [...(chapter.lessons ?? [])]
            .sort((left, right) => left.order - right.order)
            .map((lesson) => ({
            id: lesson._id.toString(),
            title: lesson.title,
            order: lesson.order,
            videoUrl: lesson.videoUrl ?? '',
            duration: lesson.duration ?? 0,
            content: lesson.content ?? null,
            fileUrl: lesson.fileUrl ?? null,
            fileName: lesson.fileName ?? null,
            note: lesson.note ?? null,
            summary: lesson.summary ?? null,
            hasQuiz: (lesson.quizQuestions?.length ?? 0) > 0,
            quizQuestions: [...(lesson.quizQuestions ?? [])].map(serializeQuizQuestion),
        })),
    };
}
export function serializeManageCourseItem(course, actor) {
    const createdAt = toIsoDate(course.createdAt);
    return {
        id: idToString(course._id),
        title: course.title,
        thumbnail: course.thumbnail ?? null,
        type: course.type,
        level: course.level,
        price: course.price,
        discountPrice: course.discountPrice ?? null,
        avgRating: course.avgRating,
        totalChapters: course.totalChapters,
        totalLessons: course.totalLessons,
        totalDuration: course.totalDuration,
        totalStudents: course.totalStudents ?? 0,
        instructor: serializeInstructor(course.instructor),
        category: course.category?._id
            ? {
                id: idToString(course.category._id),
                name: course.category.name ?? '',
            }
            : {
                id: '',
                name: 'Chưa phân loại',
            },
        status: course.status,
        rejectReason: course.rejectReason ?? null,
        createdAt,
        updatedAt: toIsoDate(course.updatedAt ?? course.createdAt),
        permissions: getManageCoursePermissions(course.status, course.instructorId, actor),
    };
}
export function serializeManageCourseDetail(course, actor) {
    return {
        ...serializeManageCourseItem(course, actor),
        description: course.description,
        targetAudience: course.targetAudience,
        learningOutcomes: [...course.learningOutcomes],
        requirements: course.requirements,
        readiness: getCourseReadiness(course),
        chapters: [...course.chapters]
            .sort((left, right) => left.order - right.order)
            .map(serializeChapter),
    };
}
//# sourceMappingURL=manage-course.serializer.js.map