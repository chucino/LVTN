import { ForbiddenException } from '@nestjs/common';
export const PUBLIC_CHAT_KINDS = [
    'greeting',
    'thanks',
    'goodbye',
    'about',
    'capabilities',
    'knowledge',
    'courses',
    'recommend',
    'course_details',
    'instructor_courses',
];
export const STAFF_CHAT_KINDS = [
    'my_teaching',
    'teaching_students',
    'pending_courses',
    'manage_courses',
    'system_stats',
    'moderation_summary',
    'finance_summary',
];
export const CHAT_KINDS = [
    ...PUBLIC_CHAT_KINDS,
    'my_courses',
    'continue',
    'orders',
    'certificates',
    ...STAFF_CHAT_KINDS,
];
export function resolveCourseScope(kind, role) {
    if (kind === 'my_courses' && role === 'ADMIN')
        return 'manage_courses';
    if (['my_courses', 'manage_courses'].includes(kind) && role === 'INSTRUCTOR')
        return 'my_teaching';
    return kind;
}
export function assertChatAccess(kind, actor) {
    if (PUBLIC_CHAT_KINDS.includes(kind))
        return;
    if (!CHAT_KINDS.includes(kind))
        throw new ForbiddenException('Chức năng này nằm ngoài phạm vi hỗ trợ của chatbot.');
    if (!actor)
        throw new ForbiddenException('Bạn đang ở chế độ khách. Hãy đăng nhập để xem dữ liệu cá nhân; bạn vẫn có thể hỏi về khóa học và giảng viên công khai.');
    const roles = {
        my_teaching: ['INSTRUCTOR', 'ADMIN'],
        teaching_students: ['INSTRUCTOR', 'ADMIN'],
        pending_courses: ['ADMIN'],
        manage_courses: ['ADMIN'],
        system_stats: ['ADMIN'],
        moderation_summary: ['INSTRUCTOR', 'ADMIN'],
        finance_summary: ['ADMIN', 'ACCOUNTANT'],
    };
    if (roles[kind] && !roles[kind].includes(actor.role))
        throw new ForbiddenException('Tài khoản của bạn không có quyền tra cứu thông tin quản trị này. Bạn có thể hỏi về thông tin công khai hoặc dữ liệu cá nhân của mình.');
}
//# sourceMappingURL=chat.access.js.map