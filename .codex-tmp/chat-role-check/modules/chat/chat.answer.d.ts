import type { CourseView, Evidence } from './chat.policy.js';
export interface AnswerContent {
    intro: string;
    items: {
        id: string;
        title: string;
        detail: string;
    }[];
    closing: string;
}
export declare function formatAnswer(evidence: Evidence[], intent?: string, role?: string, view?: CourseView): AnswerContent;
