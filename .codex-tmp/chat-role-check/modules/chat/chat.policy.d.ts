export interface ChatCard {
    title: string;
    subtitle: string;
    progressPercent?: number;
    actionLabel?: string;
    path: string;
}
export interface Evidence {
    id: string;
    text: string;
    source: string;
    instructor?: {
        id: string;
        name: string;
    };
    alternative?: {
        topic: string;
        reason: string;
        matchedTerms: string[];
    };
    courseCount?: number;
    card?: ChatCard;
}
export type CourseView = 'summary' | 'detail' | 'count';
export declare const REFUSAL = "M\u00ECnh ch\u1EC9 h\u1ED7 tr\u1EE3 tra c\u1EE9u th\u00F4ng tin trong NextCode. Kh\u00F4ng th\u1EC3 th\u1EF1c hi\u1EC7n y\u00EAu c\u1EA7u n\u00E0y.";
export declare function normalize(text: string): string;
export declare function blocked(text: string): boolean;
export declare function checkEvidence(ids: string[], evidence: Evidence[]): Evidence[];
export declare function accessibleLesson(lessons: {
    id: string;
}[], progress: Map<string, string>, requested?: string): {
    id: string;
} | null;
