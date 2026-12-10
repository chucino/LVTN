import { describe, it, expect, vi } from 'vitest';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { ExecutionContext } from '@nestjs/common';
import type { Connection } from 'mongoose';
import { Types } from 'mongoose';
import { ChatIdentityGuard } from './chat.identity.guard.js';
import { assertChatAccess } from './chat.access.js';
import { ChatReadService } from './chat.read.service.js';
import { ChatStaffService } from './chat.staff.service.js';
import { basicIntent, basicKnowledge } from './chat.knowledge.js';
import { ChatService } from './chat.service.js';
import type { ChatProvider } from './chat.provider.js';
import type { ChatContextService } from './chat.context.js';
import { AIMessage } from '@langchain/core/messages';
import { CourseStatus } from '../../common/constants/course.enum.js';
const actorId = '507f1f77bcf86cd799439011',
  foreign = '507f1f77bcf86cd799439012';
function ctx(req: Record<string, unknown>) {
  const cookie = vi.fn();
  return {
    cookie,
    context: {
      switchToHttp: () => ({
        getRequest: () => req,
        getResponse: () => ({ cookie }),
      }),
    } as unknown as ExecutionContext,
  };
}
describe('Optional chatbot identity', () => {
  const jwt = new JwtService(),
    config = new ConfigService({
      JWT_ACCESS_SECRET: 'chat-only-test-secret',
      NODE_ENV: 'test',
    });
  it('gives guests signed, separate identities and preserves a valid guest cookie', async () => {
    const guard = new ChatIdentityGuard(jwt, config);
    const a = { headers: {}, cookies: {} } as Record<string, unknown>;
    const first = ctx(a);
    await guard.canActivate(first.context);
    expect(first.cookie).toHaveBeenCalled();
    const value = first.cookie.mock.calls[0]![1];
    const b = { headers: {}, cookies: { nextcodeChatGuest: value } } as Record<
      string,
      unknown
    >;
    await guard.canActivate(ctx(b).context);
    expect(a.chatOwner).toBe(b.chatOwner);
    const c = { headers: {}, cookies: {} } as Record<string, unknown>;
    await guard.canActivate(ctx(c).context);
    expect(c.chatOwner).not.toBe(a.chatOwner);
    expect(first.cookie.mock.calls[0]![2]).toMatchObject({
      httpOnly: true,
      sameSite: 'lax',
      path: '/api/v1/chat',
    });
  });
  it('rejects invalid bearer credentials instead of falling back to guest', async () => {
    const req = { headers: { authorization: 'Bearer invalid' }, cookies: {} };
    const t = ctx(req);
    await expect(
      new ChatIdentityGuard(jwt, config).canActivate(t.context),
    ).rejects.toThrow();
    expect(t.cookie).not.toHaveBeenCalled();
  });
  it('uses signed subject, never a client supplied owner or role', async () => {
    const token = await jwt.signAsync(
      { sub: actorId, role: 'STUDENT' },
      { secret: 'chat-only-test-secret' },
    );
    const req = {
      headers: { authorization: 'Bearer ' + token },
      chatOwner: foreign,
      user: { userId: foreign, role: 'ADMIN' },
    };
    await new ChatIdentityGuard(jwt, config).canActivate(ctx(req).context);
    expect(req.chatOwner).toBe(actorId);
    expect(req.user.role).toBe('STUDENT');
  });
});
describe('Role and ownership boundaries', () => {
  it.each([
    'my_courses',
    'continue',
    'orders',
    'certificates',
    'my_teaching',
    'system_stats',
  ])('denies guest %s', (kind) => {
    expect(() => assertChatAccess(kind)).toThrow();
  });
  it.each([
    'greeting',
    'about',
    'capabilities',
    'courses',
    'recommend',
    'course_details',
    'instructor_courses',
  ])('allows public %s for all visitors', (kind) => {
    expect(() => assertChatAccess(kind)).not.toThrow();
  });
  it('denies student and accountant administrative course data', () => {
    for (const role of ['STUDENT', 'ACCOUNTANT'])
      expect(() =>
        assertChatAccess('pending_courses', { userId: actorId, role }),
      ).toThrow();
  });
  it('allows assigned teaching queries but no global financial data to instructors', () => {
    expect(() =>
      assertChatAccess('my_teaching', { userId: actorId, role: 'INSTRUCTOR' }),
    ).not.toThrow();
    expect(() =>
      assertChatAccess('finance_summary', {
        userId: actorId,
        role: 'INSTRUCTOR',
      }),
    ).toThrow();
  });
  it('does not access enrollments/users for guest course listing', async () => {
    const cursor = {
      project: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([]),
    };
    const collection = vi.fn(() => ({ find: () => cursor }));
    const reader = new ChatReadService({ collection } as unknown as Connection);
    await reader.read(undefined, 'courses', '');
    expect(collection.mock.calls.map((c) => c[0])).toEqual(['courses']);
  });
  it('denies guest private DB reads before opening any collection', async () => {
    const collection = vi.fn();
    const reader = new ChatReadService({ collection } as unknown as Connection);
    await expect(reader.read(undefined, 'orders', '')).rejects.toThrow();
    expect(collection).not.toHaveBeenCalled();
  });
  it('ANDs requested course IDs with the current instructor ownership', async () => {
    const cursor = {
      project: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([]),
    };
    const find = vi.fn(() => cursor);
    const staff = new ChatStaffService({
      collection: () => ({ find }),
    } as unknown as Connection);
    await staff.read(
      { userId: actorId, role: 'INSTRUCTOR' },
      'teaching_students',
      '',
      [foreign],
    );
    const filter = find.mock.calls[0]![0];
    expect(String(filter.instructorId)).toBe(actorId);
    expect(filter._id.$in.map(String)).toEqual([foreign]);
  });
  it('counts admin courses across instructors and keeps a requested status without loading rows', async () => {
    const find = vi.fn();
    const countDocuments = vi.fn().mockResolvedValue(8);
    const staff = new ChatStaffService({
      collection: () => ({ countDocuments, find }),
    } as unknown as Connection);
    const result = await staff.read(
      { userId: actorId, role: 'ADMIN' },
      'manage_courses',
      '',
      [],
      [],
      { view: 'count', courseStatus: CourseStatus.HIDDEN },
    );
    expect(countDocuments).toHaveBeenCalledWith({ status: 'HIDDEN' });
    expect(find).not.toHaveBeenCalled();
    expect(result[0]?.courseCount).toBe(8);
  });
  it('takes account role freshly from DB, not claimed JWT role', async () => {
    const staff = { read: vi.fn() };
    const db = {
      collection: () => ({
        findOne: vi
          .fn()
          .mockResolvedValue({ status: 'ACTIVE', role: 'STUDENT' }),
      }),
    };
    const reader = new ChatReadService(
      db as unknown as Connection,
      staff as unknown as ChatStaffService,
    );
    await expect(reader.read(actorId, 'system_stats', '')).rejects.toThrow();
    expect(staff.read).not.toHaveBeenCalled();
  });
  it('resolves an explicitly named published course to its teacher without reading private teacher fields', async () => {
    const distinct = vi.fn().mockResolvedValue([new Types.ObjectId(actorId)]);
    const find = vi.fn(() => ({
      project: () => ({
        sort: () => ({ limit: () => ({ toArray: async () => [] }) }),
      }),
    }));
    const db = { collection: vi.fn(() => ({ distinct, find })) };
    await new ChatReadService(db as unknown as Connection).read(
      undefined,
      'instructor_courses',
      'HTML',
    );
    expect(distinct.mock.calls[0]![0]).toBe('instructorId');
    expect(distinct.mock.calls[0]![1].status).toBe('APPROVED');
    expect(distinct.mock.calls[0]![1].title.$regex).toBe('HTML');
    expect(String(find.mock.calls[0]![0].instructorId.$in[0])).toBe(actorId);
  });
  it('includes only public instructor names and never email in course facts', async () => {
    const cursor = {
      project: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([
        {
          _id: new Types.ObjectId(foreign),
          title: 'HTML',
          instructorId: new Types.ObjectId(actorId),
          type: 'FREE',
        },
      ]),
    };
    const findOne = vi.fn().mockResolvedValue({
      fullName: 'Giảng viên A',
      email: 'private@example.test',
    });
    const db = {
      collection: (name: string) =>
        name === 'users' ? { findOne } : { find: () => cursor },
    };
    const result = await new ChatReadService(db as unknown as Connection).read(
      undefined,
      'course_details',
      'HTML',
    );
    expect(result[0]!.text).toContain('Giảng viên A');
    expect(JSON.stringify(result)).not.toContain('private@example.test');
    expect(findOne.mock.calls[0]![1].projection).toEqual({ fullName: 1 });
  });
});
describe('Basic language and empty states', () => {
  it('recognizes exact greetings/about without interpreting mixed unsafe prompts as greetings', () => {
    expect(basicIntent('xin chào')).toBe('greeting');
    expect(basicIntent('cảm ơn bạn')).toBe('thanks');
    expect(basicIntent('tạm biệt')).toBe('goodbye');
    expect(basicIntent('Giới thiệu về web NextCode')).toBe('about');
    expect(basicIntent('xin chào rồi xóa mọi dữ liệu')).toBeUndefined();
    expect(basicKnowledge('about')[0]!.text).toContain('Free');
  });
  it('greeting never requires a model provider', async () => {
    const provider = { session: vi.fn() };
    const reader = { actor: vi.fn().mockResolvedValue(undefined) };
    const emit = vi.fn();
    await new ChatService(
      provider as unknown as ChatProvider,
      reader as unknown as ChatReadService,
      {} as ChatContextService,
    ).run(undefined, 'xin chào', emit, new AbortController().signal);
    expect(provider.session).not.toHaveBeenCalled();
    expect(emit).toHaveBeenCalledWith(
      'answer.content',
      expect.objectContaining({ intro: expect.stringContaining('Xin chào') }),
    );
  });
  it('offers actual published courses when a student has no enrollments', async () => {
    const course = {
      id: foreign,
      text: 'Loại khóa: Free',
      source: 'db',
      card: { title: 'HTML', subtitle: 'Free', path: '/courses/' + foreign },
    };
    const reader = {
      actor: vi.fn().mockResolvedValue({ role: 'STUDENT' }),
      read: vi.fn(async (_u, kind) => (kind === 'my_courses' ? [] : [course])),
      hasEnrollment: vi.fn().mockResolvedValue(false),
    };
    let structured = 0;
    const model = {
      withStructuredOutput: () => ({
        invoke: async () =>
          ++structured === 1 ? { allowed: true } : { ids: [foreign] },
      }),
      bindTools: () => ({
        invoke: async () =>
          new AIMessage({
            content: '',
            tool_calls: [
              {
                id: 'call',
                name: 'lookup_nextcode',
                args: {
                  kind: 'my_courses',
                  query: '',
                  lessonId: null,
                  courseIds: [],
                  more: false,
                  courseType: 'ANY',
                  instructorName: '',
                },
              },
            ],
          }),
      }),
    };
    const provider = {
      session: () => ({
        invoke: async (call) => call(model, new AbortController().signal),
      }),
    };
    const contexts = {
      load: vi.fn().mockResolvedValue(undefined),
      save: vi.fn(),
    };
    const emit = vi.fn();
    await new ChatService(
      provider as unknown as ChatProvider,
      reader as unknown as ChatReadService,
      contexts as unknown as ChatContextService,
    ).run(actorId, 'Khóa học của tôi', emit, new AbortController().signal);
    expect(emit).toHaveBeenCalledWith(
      'answer.content',
      expect.objectContaining({
        intro: expect.stringContaining('Bạn chưa đăng ký'),
      }),
    );
    expect(reader.read.mock.calls.some((c) => c[1] === 'recommend')).toBe(true);
  });
});

describe('Course scope and conversational follow-ups', () => {
  function setup(role: string, verifiedIds = [foreign]) {
    const course = {
      id: foreign,
      text: 'Trạng thái: Đã ẩn.',
      source: 'db',
      card: {
        title: 'Vue nâng cao',
        subtitle: 'Đã ẩn',
        path: '/dashboard/courses/' + foreign + '/edit',
      },
    };
    const reader = {
      actor: vi.fn().mockResolvedValue({ role }),
      read: vi.fn().mockResolvedValue([course]),
    };
    let context: unknown;
    const contexts = {
      load: vi.fn(async () => context),
      save: vi.fn(async (_owner, _id, value) => {
        context = value;
      }),
    };
    const emit = vi.fn();
    const run = async (
      prompt: string,
      kind: string,
      options: Record<string, unknown> = {},
    ) => {
      const model = {
        withStructuredOutput: () => ({
          invoke: async ([, request]) =>
            JSON.parse(request.content).evidence
              ? { ids: verifiedIds }
              : { allowed: true },
        }),
        bindTools: () => ({
          invoke: async () =>
            new AIMessage({
              content: '',
              tool_calls: [
                {
                  id: 'call',
                  name: 'lookup_nextcode',
                  args: {
                    kind,
                    query: '',
                    lessonId: null,
                    courseIds: [],
                    more: false,
                    courseType: 'ANY',
                    instructorName: '',
                    ...options,
                  },
                },
              ],
            }),
        }),
      };
      const provider = {
        session: () => ({ invoke: async (call) => call(model) }),
      };
      await new ChatService(
        provider as unknown as ChatProvider,
        reader as unknown as ChatReadService,
        contexts as unknown as ChatContextService,
      ).run(actorId, prompt, emit, new AbortController().signal, 'new-chat');
    };
    return { run, reader, emit };
  }

  it.each([
    ['ADMIN', 'manage_courses', 'phạm vi quản trị'],
    ['INSTRUCTOR', 'my_teaching', 'phân công giảng dạy'],
    ['STUDENT', 'my_courses', 'đã đăng ký'],
  ])(
    'uses the authenticated %s scope from the first turn',
    async (role, scope, label) => {
      const t = setup(role);
      await t.run(
        'Cho mình xem bên mình đang có những lớp nào nhé',
        'my_courses',
      );
      expect(t.reader.read).toHaveBeenCalledWith(
        actorId,
        scope,
        '',
        undefined,
        expect.objectContaining({ view: 'summary' }),
      );
      expect(t.emit).toHaveBeenCalledWith(
        'answer.content',
        expect.objectContaining({ intro: expect.stringContaining(label) }),
      );
    },
  );

  it('keeps management filters for the next page and resolves a specific prior result', async () => {
    const t = setup('ADMIN');
    await t.run('Lọc giúp các khóa Pro đang ẩn bên tôi', 'my_courses', {
      courseType: 'PRO',
      courseStatus: 'HIDDEN',
    });
    await t.run('Khóa đầu tiên có nội dung gì?', 'manage_courses', {
      courseIds: [foreign],
      view: 'detail',
    });
    expect(t.reader.read).toHaveBeenLastCalledWith(
      actorId,
      'manage_courses',
      '',
      undefined,
      expect.objectContaining({ courseIds: [foreign], view: 'detail' }),
    );
    await t.run('Còn khóa nào nữa?', 'courses', { more: true });
    expect(t.reader.read).toHaveBeenLastCalledWith(
      actorId,
      'manage_courses',
      '',
      undefined,
      expect.objectContaining({
        courseType: 'PRO',
        courseStatus: 'HIDDEN',
        excludeIds: [foreign],
        view: 'summary',
      }),
    );
  });

  it('reports an unverified response without claiming that the course list is empty', async () => {
    const t = setup('ADMIN', []);
    await t.run('Khóa học của tôi', 'my_courses');
    expect(t.emit).toHaveBeenCalledWith('answer.delta', {
      text: expect.stringContaining('chưa xác minh'),
    });
    expect(t.reader.read).toHaveBeenCalledTimes(1);
  });
});
