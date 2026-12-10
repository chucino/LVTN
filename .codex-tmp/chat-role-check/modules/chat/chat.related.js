import { normalize } from './chat.policy.js';
const relations = [
    {
        topics: ['php', 'laravel', 'go', 'golang', 'rust', 'c++', 'cpp'],
        terms: [
            'backend',
            'lap trinh co ban',
            'nen tang lap trinh',
            'python',
            'java',
            'node',
            'nestjs',
            'huong doi tuong',
        ],
        explanation: 'Liên quan đến nền tảng lập trình hoặc xây dựng backend; đây không phải khóa dạy đúng công nghệ bạn vừa yêu cầu.',
    },
    {
        topics: [
            'android',
            'kotlin',
            'swift',
            'ios',
            'flutter',
            'react native',
            'mobile',
        ],
        terms: [
            'javascript',
            'typescript',
            'react',
            'lap trinh co ban',
            'nen tang lap trinh',
        ],
        explanation: 'Có thể bổ trợ nền tảng lập trình hoặc giao diện ứng dụng; không thay thế một khóa chuyên về công nghệ di động được yêu cầu.',
    },
    {
        topics: [
            'ai',
            'machine learning',
            'tri tue nhan tao',
            'hoc may',
            'data science',
        ],
        terms: ['python', 'sql', 'du lieu', 'database'],
        explanation: 'Có thể bổ trợ kiến thức lập trình và dữ liệu trước khi học AI; không phải khóa AI chuyên sâu.',
    },
    {
        topics: ['docker', 'devops', 'cloud', 'aws', 'linux'],
        terms: ['backend', 'node', 'nestjs', 'linux', 'server'],
        explanation: 'Liên quan đến nền tảng ứng dụng phía server; không phải khóa chuyên về công cụ hạ tầng được yêu cầu.',
    },
    {
        topics: ['java', 'spring', 'spring boot'],
        terms: [
            'backend',
            'back end',
            'oop',
            'huong doi tuong',
            'c#',
            'csharp',
            'python',
            'node',
            'nestjs',
            'javascript',
            'typescript',
            'nen tang lap trinh',
        ],
        explanation: 'Cùng hướng lập trình backend hoặc nền tảng lập trình; đây là lựa chọn thay thế, không phải khóa Java. Java và JavaScript là hai ngôn ngữ khác nhau.',
    },
    {
        topics: ['html', 'css', 'frontend', 'front end', 'web'],
        terms: [
            'html',
            'css',
            'javascript',
            'typescript',
            'vue',
            'react',
            'frontend',
            'giao dien web',
        ],
        explanation: 'Liên quan đến xây dựng giao diện và phát triển web.',
    },
    {
        topics: ['javascript', 'typescript', 'vue', 'react', 'angular'],
        terms: [
            'javascript',
            'typescript',
            'vue',
            'react',
            'html',
            'css',
            'frontend',
            'node',
            'nestjs',
        ],
        explanation: 'Có liên hệ trong lộ trình phát triển ứng dụng web; nội dung cụ thể được mô tả bên dưới.',
    },
    {
        topics: ['python', 'django', 'flask'],
        terms: [
            'python',
            'backend',
            'back end',
            'lap trinh co ban',
            'nen tang lap trinh',
            'sql',
        ],
        explanation: 'Liên quan đến nền tảng lập trình, backend hoặc dữ liệu; không đồng nghĩa khóa này dạy Python.',
    },
    {
        topics: [
            'sql',
            'mysql',
            'postgresql',
            'mongodb',
            'co so du lieu',
            'database',
        ],
        terms: [
            'sql',
            'mysql',
            'postgresql',
            'mongodb',
            'database',
            'co so du lieu',
            'backend',
            'nestjs',
        ],
        explanation: 'Liên quan đến dữ liệu hoặc phát triển backend có sử dụng cơ sở dữ liệu.',
    },
    {
        topics: ['c#', 'csharp', 'dotnet', '.net'],
        terms: [
            'c#',
            'csharp',
            'dotnet',
            'java',
            'backend',
            'oop',
            'huong doi tuong',
        ],
        explanation: 'Cùng hướng backend hoặc lập trình hướng đối tượng; cần xem ngôn ngữ thực tế của khóa.',
    },
];
export function topicPattern(term) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return `(^|[^a-zA-Z0-9])${escaped}($|[^a-zA-Z0-9])`;
}
export function topicRelation(query) {
    const text = normalize(query.trim());
    const group = relations.find((r) => r.topics.some((topic) => new RegExp(topicPattern(topic), 'i').test(text)));
    return group
        ? { terms: group.terms, explanation: group.explanation }
        : undefined;
}
export function relatedRank(title, description, outcomes, relation) {
    const heading = normalize(title), body = normalize([description, ...outcomes].join(' '));
    const matches = relation.terms.filter((term) => new RegExp(topicPattern(term), 'i').test(heading + ' ' + body));
    const score = matches.reduce((n, term) => n + (new RegExp(topicPattern(term), 'i').test(heading) ? 3 : 1), 0);
    return { score, matches };
}
//# sourceMappingURL=chat.related.js.map