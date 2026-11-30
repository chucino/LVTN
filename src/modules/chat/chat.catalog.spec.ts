import { describe, it, expect, vi } from 'vitest';
import { Types } from 'mongoose';
import type { Connection } from 'mongoose';
import { ChatReadService } from './chat.read.service.js';
import { ChatContextService } from './chat.context.js';
const user = '507f1f77bcf86cd799439011',
  course = '507f1f77bcf86cd799439012',
  seen = '507f1f77bcf86cd799439013';
function setup() {
  const cursor = {
    project: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    toArray: vi
      .fn()
      .mockResolvedValue([
        {
          _id: new Types.ObjectId(course),
          title: 'Mới',
          type: 'FREE',
          description: 'Học HTML và CSS',
          totalChapters: 4,
          totalLessons: 20,
          learningOutcomes: ['Xây dựng website'],
        },
      ]),
  };
  const find = vi.fn(() => cursor);
  const distinct = vi.fn().mockResolvedValue([new Types.ObjectId(seen)]);
  const db = {
    collection: vi.fn((name: string) =>
      name === 'users'
        ? { findOne: vi.fn().mockResolvedValue({ status: 'ACTIVE' }) }
        : name === 'enrollments'
          ? { distinct }
          : { find },
    ),
  };
  return {
    reader: new ChatReadService(db as unknown as Connection),
    find,
    distinct,
    cursor,
  };
}
describe('Public catalog retrieval', () => {
  it('excludes registered courses and previous pages, scoped to current user', async () => {
    const t = setup();
    await t.reader.read(user, 'recommend', '', undefined, {
      excludeIds: [course],
    });
    expect(String(t.distinct.mock.calls[0]![1].studentId)).toBe(user);
    const filter = t.find.mock.calls[0]![0];
    expect(filter.status).toBe('APPROVED');
    expect(filter._id.$nin.map(String)).toEqual([seen, course]);
    expect(t.cursor.limit).toHaveBeenCalledWith(3);
  });
  it('returns public course details rather than personal progress for enrolled titles', async () => {
    const t = setup();
    const result = await t.reader.read(user, 'course_details', 'Mới');
    expect(result[0]!.text).toContain('Free');
    expect(result[0]!.text).toContain('4 chương');
    expect(result[0]!.text).toContain('Học HTML và CSS');
    expect(result[0]!.card?.progressPercent).toBeUndefined();
    expect(t.cursor.project.mock.calls[0]![0]).not.toHaveProperty('chapters');
    expect(t.cursor.project.mock.calls[0]![0]).not.toHaveProperty('videoUrl');
  });
  it('filters contextual IDs by approved status and does not fall back to random details', async () => {
    const t = setup();
    await t.reader.read(user, 'course_details', '', undefined, {
      courseIds: [course],
    });
    expect(t.find.mock.calls[0]![0].status).toBe('APPROVED');
    expect(t.find.mock.calls[0]![0]._id.$in.map(String)).toEqual([course]);
    const empty = setup();
    expect(await empty.reader.read(user, 'course_details', '')).toEqual([]);
    expect(empty.find).not.toHaveBeenCalled();
  });
  it('filters subsequent catalog pages and limits public results', async () => {
    const t = setup();
    await t.reader.read(user, 'courses', '', undefined, { excludeIds: [seen] });
    expect(t.find.mock.calls[0]![0]._id.$nin.map(String)).toEqual([seen]);
    expect(t.cursor.limit).toHaveBeenCalledWith(3);
  });
});
describe('Conversation reference ownership', () => {
  it('uses owner plus conversation ID, checks expiry and never accepts another owner ID', async () => {
    const findOne = vi.fn().mockResolvedValue(null);
    const db = { collection: () => ({ findOne }) };
    const store = new ChatContextService(db as unknown as Connection);
    await store.load(user, 'shared-id');
    await store.load(course, 'shared-id');
    expect(findOne.mock.calls[0]![0]._id).not.toBe(
      findOne.mock.calls[1]![0]._id,
    );
    expect(findOne.mock.calls[0]![0].expiresAt.$gt).toBeInstanceOf(Date);
  });
});
