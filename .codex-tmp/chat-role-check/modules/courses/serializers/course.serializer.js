function idToString(id) {
    return typeof id === 'string' ? id : id.toString();
}
function serializeInstructor(instructor) {
    return {
        id: idToString(instructor._id),
        fullName: instructor.fullName,
        avatar: instructor.avatar ?? null,
    };
}
function serializeCategory(category) {
    if (!category?._id) {
        return {
            id: '',
            name: '',
        };
    }
    return {
        id: idToString(category._id),
        name: category.name ?? '',
    };
}
export function serializeCourseCard(course) {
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
        instructor: serializeInstructor(course.instructor),
        category: serializeCategory(course.category),
    };
}
function serializeLesson(lesson) {
    return {
        id: idToString(lesson._id),
        title: lesson.title,
        order: lesson.order,
        duration: lesson.duration,
        hasQuiz: lesson.hasQuiz,
    };
}
function serializeChapter(chapter) {
    return {
        id: idToString(chapter._id),
        title: chapter.title,
        order: chapter.order,
        lessons: [...chapter.lessons]
            .sort((left, right) => left.order - right.order)
            .map(serializeLesson),
    };
}
export function serializeCourseDetail(course) {
    return {
        ...serializeCourseCard(course),
        description: course.description,
        targetAudience: course.targetAudience,
        learningOutcomes: [...course.learningOutcomes],
        requirements: course.requirements,
        chapters: [...course.chapters]
            .sort((left, right) => left.order - right.order)
            .map(serializeChapter),
    };
}
//# sourceMappingURL=course.serializer.js.map