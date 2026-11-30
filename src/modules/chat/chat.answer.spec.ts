import { describe, it, expect } from 'vitest';
import { formatAnswer } from './chat.answer.js';
const fact = (id: string, title: string, progressPercent: number) => ({
  id,
  text: 'verified',
  source: 'db',
  card: {
    title,
    subtitle: 'Bài 1',
    path: '/learn/course?lessonId=lesson',
    progressPercent,
  },
});
describe('Grounded answer prose', () => {
  it('distinguishes completed courses from lessons to continue and preserves evidence IDs', () => {
    const result = formatAnswer([
      fact('a', 'Mới', 100),
      fact('b', 'Khóa B', 0),
    ]);
    expect(result.intro).toContain('2 khóa học');
    expect(result.items[0]!.title).toBe('Mới');
    expect(result.items[0]!.detail).toContain('ôn lại');
    expect(result.items[0]!.id).toBe('a');
    expect(result.items[1]!.detail).toContain('0%');
    expect(result.closing).toContain('Học tiếp');
  });
  it('never suggests continuing when every returned course is completed', () => {
    const result = formatAnswer([fact('a', 'A', 100)]);
    expect(result.closing).not.toContain('Học tiếp');
    expect(result.closing).toContain('Ôn tập');
  });
  it('retains verified guidance without inventing a course', () => {
    const result = formatAnswer([
      { id: 'help', text: 'Hướng dẫn đã duyệt', source: 'NextCode' },
    ]);
    expect(result.items[0]!.detail).toBe('Hướng dẫn đã duyệt');
    expect(result.items[0]!.title).toBe('');
  });
});
