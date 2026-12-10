export declare const PUBLIC_CHAT_KINDS: readonly ["greeting", "thanks", "goodbye", "about", "capabilities", "knowledge", "courses", "recommend", "course_details", "instructor_courses"];
export declare const STAFF_CHAT_KINDS: readonly ["my_teaching", "teaching_students", "pending_courses", "manage_courses", "system_stats", "moderation_summary", "finance_summary"];
export declare const CHAT_KINDS: readonly ["greeting", "thanks", "goodbye", "about", "capabilities", "knowledge", "courses", "recommend", "course_details", "instructor_courses", "my_courses", "continue", "orders", "certificates", "my_teaching", "teaching_students", "pending_courses", "manage_courses", "system_stats", "moderation_summary", "finance_summary"];
export interface ChatActor {
    userId: string;
    role: string;
}
export declare function resolveCourseScope(kind: string, role: string): string;
export declare function assertChatAccess(kind: string, actor?: ChatActor): void;
