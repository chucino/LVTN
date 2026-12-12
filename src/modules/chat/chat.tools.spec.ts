import { describe, it, expect, vi } from 'vitest';
import type { Connection } from 'mongoose';
import { Types } from 'mongoose';
import { ChatToolsService } from './chat.tools.service.js';

const adminId = '507f1f77bcf86cd799439001';
const instructorId = '507f1f77bcf86cd799439002';
const studentId = '507f1f77bcf86cd799439003';
const accountantId = '507f1f77bcf86cd799439004';
const courseA = new Types.ObjectId('507f1f77bcf86cd799439011');
const courseB = new Types.ObjectId('507f1f77bcf86cd799439012');

function makeCursor(rows: any[]) {
  return {
    project: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    toArray: vi.fn().mockResolvedValue(rows),
  };
}

describe('ChatToolsService RBAC, scope, and flexible querying', () => {
  it('enforces hidden course access accurately across Admin, Instructor, Student, and Guest', async () => {
    const courseFind = vi.fn(() =>
      makeCursor([
        {
          _id: courseA,
          title: 'Khóa Pro đã ẩn',
          type: 'PRO',
          status: 'HIDDEN',
          price: 500000,
          instructorId: new Types.ObjectId(instructorId),
        },
      ]),
    );
    const enrollmentFind = vi.fn(() =>
      makeCursor([
        { courseId: courseA, progressPercent: 60, status: 'LEARNING' },
      ]),
    );
    const db = {
      collection: vi.fn((name: string) => {
        if (name === 'courses') {
          return {
            find: courseFind,
            countDocuments: vi.fn().mockResolvedValue(1),
            aggregate: vi.fn(() => ({ toArray: async () => [] })),
          };
        }
        if (name === 'enrollments') {
          return {
            find: enrollmentFind,
            distinct: vi.fn().mockResolvedValue([courseA]),
            aggregate: vi.fn(() => ({ toArray: async () => [] })),
          };
        }
        return {
          find: vi.fn(() => makeCursor([])),
        };
      }),
    } as unknown as Connection;

    const svc = new ChatToolsService(db);

    // 1. Guest asking public HIDDEN -> denied
    const guestHidden = await svc.queryCourses(undefined, {
      scope: 'public',
      courseStatus: 'HIDDEN',
    });
    expect(guestHidden.ok).toBe(false);
    expect(guestHidden.deniedReason).toContain('phê duyệt');

    // 2. Student asking manage -> denied, but asking enrolled HIDDEN -> allowed for own enrollments!
    const studentManage = await svc.queryCourses(
      { userId: studentId, role: 'STUDENT' },
      { scope: 'manage', courseStatus: 'HIDDEN' },
    );
    expect(studentManage.ok).toBe(false);

    const studentEnrolledHidden = await svc.queryCourses(
      { userId: studentId, role: 'STUDENT' },
      { scope: 'enrolled', courseStatus: 'HIDDEN' },
    );
    expect(studentEnrolledHidden.ok).toBe(true);
    expect((studentEnrolledHidden.data.courses as any[])[0].status).toBe(
      'Đã ẩn',
    );
    expect(courseFind.mock.calls[0]![0].status).toBe('HIDDEN');
    expect(courseFind.mock.calls[0]![0]._id.$in).toEqual([courseA]);

    // 3. Instructor asking teaching HIDDEN -> scoped strictly to own instructorId
    const instructorHidden = await svc.queryCourses(
      { userId: instructorId, role: 'INSTRUCTOR' },
      { scope: 'teaching', courseStatus: 'HIDDEN' },
    );
    expect(instructorHidden.ok).toBe(true);
    expect(String(courseFind.mock.calls[1]![0].instructorId)).toBe(instructorId);
    expect(courseFind.mock.calls[1]![0].status).toBe('HIDDEN');

    // 4. Admin asking manage HIDDEN -> system-wide (no instructorId restriction)
    const adminHidden = await svc.queryCourses(
      { userId: adminId, role: 'ADMIN' },
      { scope: 'manage', courseStatus: 'HIDDEN', limit: 10 },
    );
    expect(adminHidden.ok).toBe(true);
    expect(courseFind.mock.calls[2]![0].instructorId).toBeUndefined();
    expect(courseFind.mock.calls[2]![0].status).toBe('HIDDEN');
  });

  it('supports flexible limits up to 20 instead of hard-coded 3', async () => {
    const cursor = makeCursor([
      { _id: courseA, title: 'Khóa 1', type: 'FREE', status: 'APPROVED' },
      { _id: courseB, title: 'Khóa 2', type: 'PRO', status: 'APPROVED' },
    ]);
    const db = {
      collection: vi.fn((name: string) =>
        name === 'courses'
          ? {
              find: vi.fn(() => cursor),
              countDocuments: vi.fn().mockResolvedValue(12),
            }
          : { find: vi.fn(() => makeCursor([])) },
      ),
    } as unknown as Connection;

    const svc = new ChatToolsService(db);
    const res = await svc.queryCourses(undefined, {
      scope: 'public',
      limit: 5,
    });
    expect(res.ok).toBe(true);
    expect(cursor.limit).toHaveBeenCalledWith(5);
    expect(res.data.totalMatched).toBe(12);
    expect(res.data.hasMore).toBe(true);

    // Clamp > 20 down to 20
    await svc.queryCourses(undefined, { scope: 'public', limit: 99 });
    expect(cursor.limit).toHaveBeenLastCalledWith(20);
  });

  it('restricts finance to ADMIN & ACCOUNTANT and computes date-ranged revenue', async () => {
    const ordersAgg = vi.fn(() => ({
      toArray: async () => [
        { _id: 'COMPLETED', count: 4, amount: 2400000, discount: 200000 },
        { _id: 'PENDING', count: 1, amount: 500000, discount: 0 },
      ],
    }));
    const txAgg = vi.fn(() => ({
      toArray: async () => [{ count: 4, amount: 2400000 }],
    }));
    const db = {
      collection: vi.fn((name: string) =>
        name === 'orders'
          ? { aggregate: ordersAgg }
          : { aggregate: txAgg },
      ),
    } as unknown as Connection;

    const svc = new ChatToolsService(db);

    // Denied for Student and Instructor
    expect(
      (
        await svc.queryFinance(
          { userId: studentId, role: 'STUDENT' },
          { action: 'summary' },
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await svc.queryFinance(
          { userId: instructorId, role: 'INSTRUCTOR' },
          { action: 'summary' },
        )
      ).ok,
    ).toBe(false);

    // Allowed for Admin & Accountant with date filters
    const adminRes = await svc.queryFinance(
      { userId: adminId, role: 'ADMIN' },
      { action: 'summary', from: '2026-12-01', to: '2026-12-31' },
    );
    expect(adminRes.ok).toBe(true);
    expect(adminRes.data.totalRevenue).toBe(2400000);
    expect(adminRes.data.completedOrders).toBe(4);
    expect(adminRes.data.successfulTransactions).toBe(4);

    const accRes = await svc.queryFinance(
      { userId: accountantId, role: 'ACCOUNTANT' },
      { action: 'summary' },
    );
    expect(accRes.ok).toBe(true);
    expect(accRes.data.totalRevenue).toBe(2400000);
  });

  it('restricts users and coupons tools strictly to ADMIN', async () => {
    const db = {
      collection: vi.fn(() => ({
        aggregate: vi.fn(() => ({ toArray: async () => [] })),
        countDocuments: vi.fn().mockResolvedValue(0),
      })),
    } as unknown as Connection;
    const svc = new ChatToolsService(db);

    for (const actor of [
      undefined,
      { userId: studentId, role: 'STUDENT' },
      { userId: instructorId, role: 'INSTRUCTOR' },
      { userId: accountantId, role: 'ACCOUNTANT' },
    ]) {
      expect(
        (await svc.queryUsers(actor, { action: 'stats' })).ok,
      ).toBe(false);
      expect(
        (await svc.queryCoupons(actor, { action: 'summary' })).ok,
      ).toBe(false);
    }

    expect(
      (await svc.queryUsers({ userId: adminId, role: 'ADMIN' }, { action: 'stats' })).ok,
    ).toBe(true);
    expect(
      (await svc.queryCoupons({ userId: adminId, role: 'ADMIN' }, { action: 'summary' })).ok,
    ).toBe(true);
  });

  it('returns role-aware UI guides for action requests like creating an account', () => {
    const svc = new ChatToolsService({} as Connection);

    // Admin -> /dashboard/users ("Tạo tài khoản mới")
    const adminGuide = svc.lookupGuide(
      { userId: adminId, role: 'ADMIN' },
      { query: 'Hãy tạo một tài khoản' },
    );
    expect((adminGuide.data.guides as any[])[0].allowed).toBe(true);
    expect(adminGuide.cards.some((c) => c.path === '/dashboard/users')).toBe(
      true,
    );

    // Guest -> /register
    const guestGuide = svc.lookupGuide(undefined, {
      query: 'Hãy tạo một tài khoản',
    });
    expect((guestGuide.data.guides as any[])[0].allowed).toBe(true);
    expect(guestGuide.cards.some((c) => c.path === '/register')).toBe(true);

    // Student asking admin user creation -> denied
    const studentGuide = svc.lookupGuide(
      { userId: studentId, role: 'STUDENT' },
      { query: 'tạo tài khoản mới cho người khác', topic: 'admin_users' },
    );
    expect((studentGuide.data.guides as any[])[0].allowed).toBe(false);
    expect(studentGuide.cards).toHaveLength(0);
  });

  it('keeps UI guides and denied reasons free of internal routes and raw system enums', async () => {
    const { FEATURE_GUIDES } = await import('./chat.knowledge.js');
    const technicalRoutePattern =
      /\/(dashboard|profile|courses|register|login|forgot-password|certificates)/i;
    const rawEnumPattern =
      /\b(PENDING|APPROVED|HIDDEN|DRAFT|ACTIVE|LOCKED|ESCALATED|ADMIN|INSTRUCTOR|STUDENT|ACCOUNTANT|scope=)\b/;

    for (const guide of FEATURE_GUIDES) {
      expect(guide.steps).not.toMatch(technicalRoutePattern);
      expect(guide.steps).not.toMatch(rawEnumPattern);
      if (guide.deniedHint) {
        expect(guide.deniedHint).not.toMatch(technicalRoutePattern);
        expect(guide.deniedHint).not.toMatch(rawEnumPattern);
      }
    }

    const svc = new ChatToolsService({} as Connection);
    const denied = await svc.queryCourses(
      { userId: studentId, role: 'STUDENT' },
      { scope: 'manage' },
    );
    expect(denied.deniedReason).not.toMatch(rawEnumPattern);
  });
});
