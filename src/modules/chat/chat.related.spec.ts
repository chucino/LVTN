import { describe, it, expect, vi } from 'vitest';
import { topicPattern, topicRelation, relatedRank } from './chat.related.js';
import { ChatReadService } from './chat.read.service.js';
import { formatAnswer } from './chat.answer.js';
import type { Connection } from 'mongoose';
import { Types } from 'mongoose';
const user = '507f1f77bcf86cd799439011',
  id = '507f1f77bcf86cd799439012',
  registered = '507f1f77bcf86cd799439013';
function setup(topic: string = 'java') {
  const cursor = {
    project: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    toArray: vi
      .fn()
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          _id: new Types.ObjectId(id),
          title: 'Nền tảng Backend với Node',
          description: 'Học phát triển backend',
          type: 'FREE',
          totalChapters: 3,
          totalLessons: 12,
        },
      ]),
  };
  const find = vi.fn(() => cursor);
  const distinct = vi.fn().mockResolvedValue([new Types.ObjectId(registered)]);
  const db = {
    collection: vi.fn((n: string) =>
      n === 'users'
        ? { findOne: vi.fn().mockResolvedValue({ status: 'ACTIVE' }) }
        : n === 'enrollments'
          ? { distinct }
          : { find },
    ),
  };
  return {
    reader: new ChatReadService(db as unknown as Connection),
    find,
    cursor,
  };
}
describe('Related course alternatives', () => {
  it('does not match Java against JavaScript', () => {
    expect(
      new RegExp(topicPattern('java'), 'i').test('JavaScript cơ bản'),
    ).toBe(false);
    expect(new RegExp(topicPattern('java'), 'i').test('Lập trình Java')).toBe(
      true,
    );
  });
  it('requires relevance in actual course metadata', () => {
    const relation = topicRelation('java')!;
    expect(relatedRank('Khóa nấu ăn', 'Làm bánh', [], relation).score).toBe(0);
    expect(relatedRank('Backend Node', '', [], relation).score).toBeGreaterThan(
      0,
    );
  });
  it('keeps type, ownership exclusions and seen IDs during fallback', async () => {
    const t = setup();
    const r = await t.reader.read(user, 'recommend', 'java', undefined, {
      courseType: 'FREE',
      excludeIds: [id],
    });
    const f = t.find.mock.calls[1]![0];
    expect(f.status).toBe('APPROVED');
    expect(f.type).toBe('FREE');
    expect(f._id.$nin.map(String)).toEqual([registered, id]);
    expect(r[0]!.alternative?.topic).toBe('java');
    expect(r[0]!.alternative?.matchedTerms).toContain('backend');
  });
  it('labels alternatives clearly without claiming exact Java coverage', async () => {
    const t = setup();
    const r = await t.reader.read(user, 'recommend', 'java');
    const answer = formatAnswer(r, 'recommend');
    expect(answer.intro).toContain('chưa tìm thấy');
    expect(answer.intro).toContain('lựa chọn thay thế');
    expect(answer.items[0]!.detail).toContain('không phải khóa Java');
  });
  it('does not substitute unrelated topics or named course details', async () => {
    const t = setup();
    expect(await t.reader.read(user, 'recommend', 'vẽ tranh')).toEqual([]);
    expect(t.find).toHaveBeenCalledTimes(1);
    const d = setup();
    expect(await d.reader.read(user, 'course_details', 'java')).toEqual([]);
    expect(d.find).toHaveBeenCalledTimes(1);
  });
  it('returns direct matches without running fallback', async () => {
    const t = setup();
    t.cursor.toArray
      .mockReset()
      .mockResolvedValue([
        { _id: new Types.ObjectId(id), title: 'Java cơ bản', type: 'FREE' },
      ]);
    const r = await t.reader.read(user, 'recommend', 'java');
    expect(r[0]!.alternative).toBeUndefined();
    expect(t.find).toHaveBeenCalledTimes(1);
  });
});
