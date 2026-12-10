export interface TopicRelation {
    terms: string[];
    explanation: string;
}
export declare function topicPattern(term: string): string;
export declare function topicRelation(query: string): TopicRelation | undefined;
export declare function relatedRank(title: string, description: string, outcomes: string[], relation: TopicRelation): {
    score: number;
    matches: string[];
};
