import { type Evidence } from './chat.policy.js';
export declare function retrieveKnowledge(query: string): Evidence[];
export declare function basicKnowledge(kind: 'greeting' | 'about' | 'thanks' | 'goodbye'): Evidence[];
export declare function basicIntent(prompt: string): 'greeting' | 'about' | 'capabilities' | 'thanks' | 'goodbye' | undefined;
export declare function roleKnowledge(role: string): Evidence[];
