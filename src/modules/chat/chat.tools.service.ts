import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { Types } from 'mongoose';
import type { ChatActor } from './chat.access.js';
import { lookupFeatureGuides } from './chat.knowledge.js';
import { accessibleLesson, type ChatCard } from './chat.policy.js';
import { relatedRank, topicPattern, topicRelation } from './chat.related.js';
import type { CourseRef } from './chat.context.js';

export interface ToolResult {
  ok: boolean;
  source: string;
  data: Record<string, unknown>;
  cards: (ChatCard & { evidenceId: string })[];
  courseRefs: CourseRef[];
  deniedReason?: string;
}

const COURSE_STATUS_VI: Record<string, string> = {
  DRAFT: 'Nháp',
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  HIDDEN: 'Đã ẩn',
};

const ORDER_STATUS_VI: Record<string, string> = {
  PENDING: 'Chờ thanh toán',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Hết hạn',
};

const REPORT_STATUS_VI: Record<string, string> = {
  PENDING: 'Đang chờ giảng viên xử lý',
  ESCALATED: 'Đã chuyển lên Quản trị viên',
  RESOLVED: 'Đã xử lý',
  DISMISSED: 'Đã bỏ qua',
};

const REPORT_TARGET_VI: Record<string, string> = {
  COMMENT: 'Bình luận',
  REVIEW: 'Đánh giá',
};

const ROLE_VI: Record<string, string> = {
  STUDENT: 'Học viên',
  INSTRUCTOR: 'Giảng viên',
  ACCOUNTANT: 'Kế toán',
  ADMIN: 'Quản trị viên',
  GUEST: 'Khách chưa đăng nhập',
};

const USER_STATUS_VI: Record<string, string> = {
  ACTIVE: 'Đang hoạt động',
  PENDING: 'Chờ xác minh',
  LOCKED: 'Đã khóa',
};

const CAMPAIGN_STATUS_VI: Record<string, string> = {
  DRAFT: 'Nháp',
  ACTIVE: 'Đang chạy',
  PAUSED: 'Tạm dừng',
  ENDED: 'Đã kết thúc',
};

const DISCOUNT_TYPE_VI: Record<string, string> = {
  PERCENT: 'Giảm theo phần trăm',
  FIXED: 'Giảm số tiền cố định',
};

const REDEMPTION_STATUS_VI: Record<string, string> = {
  RESERVED: 'Đang giữ lượt',
  USED: 'Đã sử dụng',
  RELEASED: 'Đã hoàn lượt',
};

const ENROLLMENT_STATUS_VI: Record<string, string> = {
  LEARNING: 'Đang học',
  COMPLETED: 'Đã hoàn thành',
};

const CERTIFICATE_STATUS_VI: Record<string, string> = {
  VALID: 'Hợp lệ',
  REVOKED: 'Đã thu hồi',
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function clampLimit(
  value: number | undefined,
  fallback = 8,
  max = 20,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(1, Math.min(max, Math.floor(value)));
}

function clampOffset(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(500, Math.floor(value)));
}

function parseVnDateRange(from?: string | null, to?: string | null): {
  start?: Date;
  end?: Date;
  error?: string;
} {
  const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
  let start: Date | undefined;
  let end: Date | undefined;
  if (from) {
    if (!isoPattern.test(from)) {
      return { error: 'Định dạng ngày bắt đầu phải là YYYY-MM-DD.' };
    }
    start = new Date(`${from}T00:00:00.000+07:00`);
    if (Number.isNaN(start.getTime())) {
      return { error: 'Ngày bắt đầu không hợp lệ.' };
    }
  }
  if (to) {
    if (!isoPattern.test(to)) {
      return { error: 'Định dạng ngày kết thúc phải là YYYY-MM-DD.' };
    }
    end = new Date(`${to}T23:59:59.999+07:00`);
    if (Number.isNaN(end.getTime())) {
      return { error: 'Ngày kết thúc không hợp lệ.' };
    }
  }
  if (start && end && start > end) {
    return { error: 'Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.' };
  }
  return { start, end };
}

function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount))} đồng`;
}

function validObjectIds(ids?: string[]): Types.ObjectId[] {
  return (ids ?? [])
    .filter((id) => Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id));
}

@Injectable()
export class ChatToolsService {
  constructor(@InjectConnection() private readonly db: Connection) {}

  async queryCourses(
    principal: ChatActor | undefined,
    params: {
      scope?: 'public' | 'enrolled' | 'teaching' | 'manage' | 'recommend';
      mode?: 'list' | 'count' | 'detail' | 'breakdown';
      query?: string;
      courseType?: 'ANY' | 'FREE' | 'PRO';
      courseStatus?: 'DRAFT' | 'PENDING' | 'APPROVED' | 'HIDDEN' | null;
      category?: string;
      level?: string;
      instructorName?: string;
      courseIds?: string[];
      sortBy?:
        | 'default'
        | 'newest'
        | 'rating_desc'
        | 'price_asc'
        | 'price_desc'
        | 'students_desc';
      limit?: number;
      offset?: number;
    },
  ): Promise<ToolResult> {
    const role = principal?.role ?? 'GUEST';
    const userId = principal?.userId;
    const requestedScope =
      params.scope ??
      (role === 'ADMIN'
        ? 'manage'
        : role === 'INSTRUCTOR'
          ? 'teaching'
          : 'public');
    const mode = params.mode ?? 'list';
    const limit = clampLimit(params.limit, 8, 20);
    const offset = clampOffset(params.offset);

    // Kiểm soát phân quyền theo scope ở backend
    if (requestedScope === 'manage' && role !== 'ADMIN') {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          role === 'INSTRUCTOR'
            ? 'Tài khoản Giảng viên không có quyền xem toàn bộ khóa học trên hệ thống; bạn chỉ có thể tra cứu trong phạm vi các khóa mình được phân công giảng dạy hoặc danh mục khóa học công khai.'
            : role === 'STUDENT'
              ? 'Tài khoản Học viên không có quyền xem dữ liệu quản trị toàn hệ thống; bạn có thể xem danh mục khóa học công khai hoặc các khóa học mình đã đăng ký.'
              : 'Chức năng tra cứu toàn bộ khóa học quản trị chỉ dành cho Quản trị viên. Bạn có thể xem danh mục khóa học công khai.',
        data: { scope: requestedScope, role: ROLE_VI[role] ?? role },
        cards: [],
        courseRefs: [],
      };
    }

    if (
      requestedScope === 'teaching' &&
      role !== 'INSTRUCTOR' &&
      role !== 'ADMIN'
    ) {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          'Chỉ Giảng viên hoặc Quản trị viên mới có phạm vi khóa học giảng dạy.',
        data: { scope: requestedScope, role },
        cards: [],
        courseRefs: [],
      };
    }

    if (requestedScope === 'enrolled' && !principal) {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          'Bạn đang ở chế độ khách. Hãy đăng nhập để xem các khóa học đã đăng ký; bạn vẫn có thể tra cứu khóa học công khai.',
        data: { scope: requestedScope, role },
        cards: [
          {
            evidenceId: 'login-prompt',
            title: 'Đăng nhập NextCode',
            subtitle: 'Xem khóa học và tiến độ cá nhân',
            path: '/login',
            actionLabel: 'Đăng nhập',
          },
        ],
        courseRefs: [],
      };
    }

    if (
      (requestedScope === 'public' || requestedScope === 'recommend') &&
      params.courseStatus &&
      params.courseStatus !== 'APPROVED'
    ) {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          role === 'STUDENT'
            ? 'Danh mục công khai chỉ hiển thị các khóa học đã xuất bản. Học viên không xem được khóa ẩn hoặc bản nháp toàn hệ thống, nhưng vẫn có thể kiểm tra trạng thái các khóa mình đã đăng ký.'
            : 'Danh mục công khai chỉ bao gồm các khóa học đã được phê duyệt.',
        data: {
          scope: requestedScope,
          requestedStatus: COURSE_STATUS_VI[params.courseStatus] ?? params.courseStatus,
          role: ROLE_VI[role] ?? role,
        },
        cards: [],
        courseRefs: [],
      };
    }

    const filter: Record<string, unknown> = {};
    const studentObjId = userId ? new Types.ObjectId(userId) : undefined;
    let enrolledIds: Types.ObjectId[] = [];
    const enrollmentByCourseId = new Map<
      string,
      { progressPercent: number; status: string }
    >();

    if (requestedScope === 'public' || requestedScope === 'recommend') {
      filter.status = 'APPROVED';
      if (requestedScope === 'recommend' && studentObjId) {
        enrolledIds = await this.db
          .collection('enrollments')
          .distinct('courseId', { studentId: studentObjId });
        if (enrolledIds.length) {
          filter._id = { $nin: enrolledIds };
        }
      }
    } else if (requestedScope === 'enrolled') {
      const enrollments = await this.db
        .collection('enrollments')
        .find({ studentId: studentObjId })
        .project({ courseId: 1, progressPercent: 1, status: 1 })
        .toArray();
      enrolledIds = enrollments.map((e) => e.courseId as Types.ObjectId);
      for (const e of enrollments) {
        enrollmentByCourseId.set(String(e.courseId), {
          progressPercent: Number(e.progressPercent ?? 0),
          status: String(e.status ?? 'LEARNING'),
        });
      }
      filter._id = { $in: enrolledIds };
      if (params.courseStatus) filter.status = params.courseStatus;
    } else if (requestedScope === 'teaching') {
      filter.instructorId = new Types.ObjectId(userId!);
      if (params.courseStatus) filter.status = params.courseStatus;
    } else if (requestedScope === 'manage') {
      if (params.courseStatus) filter.status = params.courseStatus;
    }

    if (params.courseType && params.courseType !== 'ANY') {
      filter.type = params.courseType;
    }
    if (params.level?.trim()) {
      filter.level = {
        $regex: escapeRegex(params.level.trim()),
        $options: 'i',
      };
    }

    // Lọc theo danh mục
    if (params.category?.trim()) {
      const cats = await this.db
        .collection('categories')
        .find({
          name: { $regex: escapeRegex(params.category.trim()), $options: 'i' },
        })
        .project({ _id: 1 })
        .toArray();
      if (!cats.length) {
        return {
          ok: true,
          source: this.courseSourceLabel(requestedScope),
          data: {
            scope: requestedScope,
            totalMatched: 0,
            courses: [],
            note: `Không tìm thấy danh mục khớp với "${params.category.trim()}".`,
          },
          cards: [],
          courseRefs: [],
        };
      }
      filter.categoryId = { $in: cats.map((c) => c._id) };
    }

    // Lọc theo giảng viên (chỉ cho phép tìm theo tên hiển thị)
    if (params.instructorName?.trim() && requestedScope !== 'teaching') {
      const teacherMatch: Record<string, unknown> = {
        fullName: {
          $regex: escapeRegex(params.instructorName.trim()),
          $options: 'i',
        },
      };
      if (requestedScope === 'public' || requestedScope === 'recommend') {
        const publishedInstructorIds = await this.db
          .collection('courses')
          .distinct('instructorId', { status: 'APPROVED' });
        teacherMatch._id = { $in: publishedInstructorIds };
      }
      const teachers = await this.db
        .collection('users')
        .find(teacherMatch)
        .project({ _id: 1, fullName: 1 })
        .limit(10)
        .toArray();
      if (!teachers.length) {
        return {
          ok: true,
          source: this.courseSourceLabel(requestedScope),
          data: {
            scope: requestedScope,
            totalMatched: 0,
            courses: [],
            note: `Không tìm thấy giảng viên khớp với "${params.instructorName.trim()}".`,
          },
          cards: [],
          courseRefs: [],
        };
      }
      filter.instructorId = { $in: teachers.map((t) => t._id) };
    }

    // Lọc theo danh sách ID khóa học (AND chặt với quyền sở hữu!)
    const requestedIds = validObjectIds(params.courseIds);
    if (requestedIds.length) {
      if (requestedScope === 'enrolled') {
        const allowedSet = new Set(enrolledIds.map(String));
        const intersected = requestedIds.filter((id) =>
          allowedSet.has(String(id)),
        );
        filter._id = { $in: intersected };
      } else {
        filter._id = {
          ...(filter._id as Record<string, unknown> | undefined),
          $in: requestedIds,
        };
      }
    }

    // Lọc theo từ khóa tên / chủ đề
    const q = params.query?.trim() ?? '';
    if (q && !requestedIds.length) {
      if (requestedScope === 'public' || requestedScope === 'recommend') {
        const regex = { $regex: topicPattern(q), $options: 'i' };
        filter.$or = [
          { title: regex },
          { description: regex },
          { learningOutcomes: regex },
        ];
      } else {
        filter.title = { $regex: escapeRegex(q), $options: 'i' };
      }
    }

    const coursesCol = this.db.collection('courses');
    const source = this.courseSourceLabel(requestedScope);

    // Mode COUNT
    if (mode === 'count') {
      const totalMatched = await coursesCol.countDocuments(filter);
      return {
        ok: true,
        source,
        data: {
          scope: requestedScope,
          filters: {
            query: q || null,
            courseType:
              params.courseType === 'FREE'
                ? 'Miễn phí'
                : params.courseType === 'PRO'
                  ? 'Pro'
                  : 'Tất cả',
            courseStatus: params.courseStatus
              ? (COURSE_STATUS_VI[params.courseStatus] ?? params.courseStatus)
              : null,
            category: params.category ?? null,
            level: params.level ?? null,
            instructorName: params.instructorName ?? null,
          },
          totalMatched,
        },
        cards: this.scopeSummaryCards(requestedScope),
        courseRefs: [],
      };
    }

    // Mode BREAKDOWN (phân bổ theo trạng thái, loại khóa, trình độ, danh mục)
    if (mode === 'breakdown') {
      const [facet] = await coursesCol
        .aggregate<{
          total: { count: number }[];
          byStatus: { _id: string; count: number }[];
          byType: { _id: string; count: number }[];
          byLevel: { _id: string; count: number }[];
          byCategory: { _id: Types.ObjectId | null; count: number }[];
        }>([
          { $match: filter },
          {
            $facet: {
              total: [{ $count: 'count' }],
              byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
              byType: [{ $group: { _id: '$type', count: { $sum: 1 } } }],
              byLevel: [{ $group: { _id: '$level', count: { $sum: 1 } } }],
              byCategory: [
                { $group: { _id: '$categoryId', count: { $sum: 1 } } },
              ],
            },
          },
        ])
        .toArray();

      const catIds = (facet?.byCategory ?? [])
        .map((c) => c._id)
        .filter((id): id is Types.ObjectId => Boolean(id));
      const catDocs = catIds.length
        ? await this.db
            .collection('categories')
            .find({ _id: { $in: catIds } })
            .project({ name: 1 })
            .toArray()
        : [];
      const catNameMap = new Map(catDocs.map((c) => [String(c._id), c.name]));

      return {
        ok: true,
        source,
        data: {
          scope: requestedScope,
          totalMatched: facet?.total[0]?.count ?? 0,
          byStatus: (facet?.byStatus ?? []).map((s) => ({
            status: COURSE_STATUS_VI[s._id] ?? s._id,
            count: s.count,
          })),
          byType: (facet?.byType ?? []).map((t) => ({
            type: t._id === 'FREE' ? 'Miễn phí' : 'Pro',
            count: t.count,
          })),
          byLevel: (facet?.byLevel ?? []).map((l) => ({
            level: l._id || 'Chưa phân loại',
            count: l.count,
          })),
          byCategory: (facet?.byCategory ?? []).map((c) => ({
            category: c._id
              ? (catNameMap.get(String(c._id)) ?? 'Khác')
              : 'Chưa gắn danh mục',
            count: c.count,
          })),
        },
        cards: this.scopeSummaryCards(requestedScope),
        courseRefs: [],
      };
    }

    // Mode LIST / DETAIL
    const totalMatched = await coursesCol.countDocuments(filter);
    const sortBy = params.sortBy ?? 'default';
    let rows: Record<string, any>[] = [];

    if (sortBy === 'students_desc') {
      rows = await coursesCol
        .aggregate([
          { $match: filter },
          {
            $lookup: {
              from: 'enrollments',
              localField: '_id',
              foreignField: 'courseId',
              pipeline: [{ $project: { _id: 1 } }],
              as: 'enr',
            },
          },
          { $addFields: { totalStudents: { $size: '$enr' } } },
          { $sort: { totalStudents: -1, avgRating: -1, _id: 1 } },
          { $skip: offset },
          { $limit: limit },
          { $project: { enr: 0, chapters: 0 } },
        ])
        .toArray();
    } else {
      const sortSpec: Record<string, 1 | -1> =
        sortBy === 'newest'
          ? { createdAt: -1, _id: -1 }
          : sortBy === 'rating_desc'
            ? { avgRating: -1, _id: 1 }
            : sortBy === 'price_asc'
              ? { price: 1, _id: 1 }
              : sortBy === 'price_desc'
                ? { price: -1, _id: 1 }
                : requestedScope === 'recommend'
                  ? { avgRating: -1, _id: 1 }
                  : { createdAt: -1, _id: 1 };

      const projection: Record<string, 1> = {
        title: 1,
        type: 1,
        status: 1,
        level: 1,
        price: 1,
        discountPrice: 1,
        avgRating: 1,
        totalChapters: 1,
        totalLessons: 1,
        totalDuration: 1,
        instructorId: 1,
        categoryId: 1,
        ...(mode === 'detail'
          ? {
              description: 1,
              learningOutcomes: 1,
              requirements: 1,
              targetAudience: 1,
              'chapters.title': 1,
              'chapters.order': 1,
            }
          : {}),
      };

      rows = await coursesCol
        .find(filter)
        .project(projection)
        .sort(sortSpec)
        .skip(offset)
        .limit(limit)
        .toArray();
    }

    // Gợi ý thay thế liên quan cho public/recommend nếu không có kết quả chính xác
    let alternativeNote: string | undefined;
    if (
      !rows.length &&
      q &&
      (requestedScope === 'public' || requestedScope === 'recommend')
    ) {
      const relation = topicRelation(q);
      if (relation) {
        const relFilter = { ...filter };
        delete relFilter.$or;
        const pattern = relation.terms.map(topicPattern).join('|');
        relFilter.$or = [
          { title: { $regex: pattern, $options: 'i' } },
          { description: { $regex: pattern, $options: 'i' } },
          { learningOutcomes: { $regex: pattern, $options: 'i' } },
        ];
        const candidates = await coursesCol
          .find(relFilter)
          .project({
            title: 1,
            type: 1,
            status: 1,
            level: 1,
            price: 1,
            discountPrice: 1,
            avgRating: 1,
            totalChapters: 1,
            totalLessons: 1,
            instructorId: 1,
            description: 1,
            learningOutcomes: 1,
          })
          .limit(100)
          .toArray();
        const ranked = candidates
          .map((c) => ({
            course: c,
            ...relatedRank(
              String(c.title ?? ''),
              String(c.description ?? ''),
              c.learningOutcomes ?? [],
              relation,
            ),
          }))
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, Math.min(limit, 5));
        rows = ranked.map((r) => r.course);
        if (rows.length) {
          alternativeNote = `Không có khóa học dạy đúng chủ đề "${q}". Dưới đây là các khóa liên quan mang tính gợi ý thay thế (${relation.explanation}).`;
        }
      }
    }

    // Nối tên giảng viên & danh mục (chỉ lấy fullName, không lấy email)
    const instructorIds = [
      ...new Set(
        rows.map((r) => r.instructorId).filter(Boolean).map(String),
      ),
    ].map((id) => new Types.ObjectId(id));
    const categoryIds = [
      ...new Set(rows.map((r) => r.categoryId).filter(Boolean).map(String)),
    ].map((id) => new Types.ObjectId(id));

    const [teachers, categories] = await Promise.all([
      instructorIds.length
        ? this.db
            .collection('users')
            .find({ _id: { $in: instructorIds } })
            .project({ fullName: 1 })
            .toArray()
        : Promise.resolve([]),
      categoryIds.length
        ? this.db
            .collection('categories')
            .find({ _id: { $in: categoryIds } })
            .project({ name: 1 })
            .toArray()
        : Promise.resolve([]),
    ]);
    const teacherMap = new Map(teachers.map((t) => [String(t._id), t.fullName]));
    const categoryMap = new Map(categories.map((c) => [String(c._id), c.name]));

    // Nếu là staff và chưa có totalStudents, đếm nhanh số học viên cho các khóa được trả về
    const studentCountMap = new Map<string, number>();
    if (
      (requestedScope === 'manage' || requestedScope === 'teaching') &&
      rows.length &&
      sortBy !== 'students_desc'
    ) {
      const counts = await this.db
        .collection('enrollments')
        .aggregate<{ _id: Types.ObjectId; count: number }>([
          { $match: { courseId: { $in: rows.map((r) => r._id) } } },
          { $group: { _id: '$courseId', count: { $sum: 1 } } },
        ])
        .toArray();
      for (const c of counts) studentCountMap.set(String(c._id), c.count);
    }

    const cards: (ChatCard & { evidenceId: string })[] = [];
    const courseRefs: CourseRef[] = [];

    const formatted = rows.map((c) => {
      const cid = String(c._id);
      const teacherName = teacherMap.get(String(c.instructorId)) ?? 'Chưa cập nhật';
      const categoryName = c.categoryId
        ? (categoryMap.get(String(c.categoryId)) ?? null)
        : null;
      const enr = enrollmentByCourseId.get(cid);
      const effectivePrice =
        c.type === 'PRO' ? (c.discountPrice ?? c.price ?? 0) : 0;

      courseRefs.push({ id: cid, title: c.title, instructorName: teacherName });

      const isStaffView =
        requestedScope === 'manage' || requestedScope === 'teaching';
      if (cards.length < 8) {
        cards.push({
          evidenceId: cid,
          title: c.title,
          subtitle: isStaffView
            ? `${COURSE_STATUS_VI[c.status] ?? c.status} · ${c.type === 'FREE' ? 'Miễn phí' : 'Pro'}`
            : requestedScope === 'enrolled'
              ? `${enr?.progressPercent ?? 0}% · ${COURSE_STATUS_VI[c.status] ?? c.status}`
              : c.type === 'FREE'
                ? 'Miễn phí'
                : formatVnd(effectivePrice),
          ...(requestedScope === 'enrolled' && enr
            ? { progressPercent: enr.progressPercent }
            : {}),
          path: isStaffView
            ? `/dashboard/courses/${cid}/edit`
            : requestedScope === 'enrolled' &&
                (c.status === 'APPROVED' || c.status === 'HIDDEN')
              ? `/learn/${cid}`
              : c.status === 'APPROVED'
                ? `/courses/${cid}`
                : '/profile?tab=courses',
          actionLabel: isStaffView
            ? 'Mở quản lý khóa'
            : requestedScope === 'enrolled'
              ? c.status === 'DRAFT' || c.status === 'PENDING'
                ? 'Xem trong hồ sơ'
                : 'Vào học'
              : 'Xem chi tiết',
        });
      }

      return {
        id: cid,
        title: c.title,
        type: c.type === 'FREE' ? 'Miễn phí' : 'Pro',
        status: COURSE_STATUS_VI[c.status] ?? c.status,
        level: c.level ?? null,
        category: categoryName,
        instructor: teacherName,
        price: c.type === 'PRO' ? (c.price ?? 0) : 0,
        discountPrice: c.type === 'PRO' ? (c.discountPrice ?? null) : null,
        avgRating: c.avgRating ?? 0,
        totalChapters: c.totalChapters ?? 0,
        totalLessons: c.totalLessons ?? 0,
        ...(typeof c.totalStudents === 'number'
          ? { totalStudents: c.totalStudents }
          : studentCountMap.has(cid)
            ? { totalStudents: studentCountMap.get(cid) }
            : {}),
        ...(enr
          ? {
              enrollmentStatus: ENROLLMENT_STATUS_VI[enr.status] ?? enr.status,
              progressPercent: enr.progressPercent,
            }
          : {}),
        ...(mode === 'detail'
          ? {
              description: c.description
                ? String(c.description).slice(0, 1200)
                : null,
              learningOutcomes: (c.learningOutcomes ?? []).slice(0, 8),
              requirements: c.requirements
                ? String(c.requirements).slice(0, 400)
                : null,
              chapters: (c.chapters ?? [])
                .slice()
                .sort(
                  (a: { order: number }, b: { order: number }) =>
                    a.order - b.order,
                )
                .slice(0, 15)
                .map((ch: { title: string; order: number }) => ch.title),
            }
          : {}),
      };
    });

    return {
      ok: true,
      source,
      data: {
        scope: requestedScope,
        mode,
        totalMatched: alternativeNote ? rows.length : totalMatched,
        returnedCount: formatted.length,
        offset,
        hasMore: !alternativeNote && offset + formatted.length < totalMatched,
        ...(alternativeNote ? { alternativeNote } : {}),
        courses: formatted,
      },
      cards,
      courseRefs,
    };
  }

  async queryLearning(
    principal: ChatActor | undefined,
    params: {
      action:
        | 'my_progress'
        | 'my_certificates'
        | 'my_orders'
        | 'course_students';
      query?: string;
      courseIds?: string[];
      status?: string;
      sortBy?: 'default' | 'students_desc' | 'completed_desc';
      limit?: number;
    },
  ): Promise<ToolResult> {
    if (!principal) {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          'Bạn đang ở chế độ khách. Hãy đăng nhập để tra cứu tiến độ học tập, chứng chỉ hoặc đơn hàng cá nhân.',
        data: { action: params.action },
        cards: [
          {
            evidenceId: 'login-learning',
            title: 'Đăng nhập NextCode',
            subtitle: 'Truy cập dữ liệu học tập cá nhân',
            path: '/login',
            actionLabel: 'Đăng nhập',
          },
        ],
        courseRefs: [],
      };
    }

    const userObjId = new Types.ObjectId(principal.userId);
    const limit = clampLimit(params.limit, 10, 20);
    const q = params.query?.trim() ?? '';

    if (params.action === 'my_certificates') {
      const certs = await this.db
        .collection('certificates')
        .find({ studentId: userObjId })
        .sort({ issuedAt: -1, _id: -1 })
        .limit(limit)
        .toArray();
      const missingCourseIds = certs
        .filter((c) => !c.courseTitle && c.courseId)
        .map((c) => c.courseId);
      const courses = missingCourseIds.length
        ? await this.db
            .collection('courses')
            .find({ _id: { $in: missingCourseIds } })
            .project({ title: 1 })
            .toArray()
        : [];
      const courseMap = new Map(courses.map((c) => [String(c._id), c.title]));

      const items = certs.map((c) => ({
        certificateCode: c.certificateCode,
        courseTitle:
          c.courseTitle || courseMap.get(String(c.courseId)) || 'Khóa học NextCode',
        instructorName: c.instructorName || 'Giảng viên NextCode',
        status: CERTIFICATE_STATUS_VI[c.status] ?? c.status,
        issuedAt: c.issuedAt ? new Date(c.issuedAt).toISOString() : null,
      }));
      return {
        ok: true,
        source: 'Chứng chỉ cá nhân NextCode',
        data: { total: items.length, certificates: items },
        cards: items.slice(0, 6).map((c) => ({
          evidenceId: `cert-${c.certificateCode}`,
          title: `${c.certificateCode} · ${c.courseTitle}`,
          subtitle: c.status,
          path: `/certificates/verify/${c.certificateCode}`,
          actionLabel: 'Xem chứng chỉ',
        })),
        courseRefs: [],
      };
    }

    if (params.action === 'my_orders') {
      const filter: Record<string, unknown> = { studentId: userObjId };
      if (params.status) filter.status = params.status;
      const orders = await this.db
        .collection('orders')
        .find(filter)
        .project({
          orderCode: 1,
          courseId: 1,
          finalAmount: 1,
          discountAmount: 1,
          couponCode: 1,
          status: 1,
          createdAt: 1,
          paidAt: 1,
        })
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit)
        .toArray();
      const courseIds = [
        ...new Set(orders.map((o) => o.courseId).filter(Boolean)),
      ];
      const courses = courseIds.length
        ? await this.db
            .collection('courses')
            .find({ _id: { $in: courseIds } })
            .project({ title: 1 })
            .toArray()
        : [];
      const titleMap = new Map(courses.map((c) => [String(c._id), c.title]));
      const items = orders.map((o) => ({
        orderCode: o.orderCode,
        courseTitle: titleMap.get(String(o.courseId)) ?? 'Khóa học NextCode',
        finalAmount: o.finalAmount,
        discountAmount: o.discountAmount ?? 0,
        couponCode: o.couponCode ?? null,
        status: ORDER_STATUS_VI[o.status] ?? o.status,
        createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : null,
        paidAt: o.paidAt ? new Date(o.paidAt).toISOString() : null,
      }));
      return {
        ok: true,
        source: 'Đơn hàng cá nhân NextCode',
        data: { total: items.length, orders: items },
        cards: [
          {
            evidenceId: 'my-orders',
            title: 'Đơn hàng & Giao dịch của tôi',
            subtitle: `${items.length} đơn hàng gần nhất`,
            path: '/profile?tab=orders',
            actionLabel: 'Xem đơn hàng',
          },
        ],
        courseRefs: [],
      };
    }

    if (params.action === 'my_progress') {
      const enrollments = await this.db
        .collection('enrollments')
        .find({ studentId: userObjId })
        .sort({ updatedAt: -1, enrolledAt: -1 })
        .toArray();
      if (!enrollments.length) {
        return {
          ok: true,
          source: 'Tiến độ học tập cá nhân NextCode',
          data: { total: 0, courses: [] },
          cards: [
            {
              evidenceId: 'explore-courses',
              title: 'Khám phá khóa học',
              subtitle: 'Bạn chưa đăng ký khóa học nào',
              path: '/courses',
              actionLabel: 'Xem danh mục khóa học',
            },
          ],
          courseRefs: [],
        };
      }
      const reqIds = validObjectIds(params.courseIds);
      const enrolledIds = enrollments.map((e) => e.courseId as Types.ObjectId);
      const courseFilter: Record<string, unknown> = {
        _id: reqIds.length
          ? {
              $in: reqIds.filter((id) =>
                enrolledIds.some((eId) => String(eId) === String(id)),
              ),
            }
          : { $in: enrolledIds },
      };
      if (q && !reqIds.length) {
        courseFilter.title = { $regex: escapeRegex(q), $options: 'i' };
      }

      const courses = await this.db
        .collection('courses')
        .find(courseFilter)
        .project({
          title: 1,
          status: 1,
          type: 1,
          'chapters.order': 1,
          'chapters.lessons._id': 1,
          'chapters.lessons.order': 1,
          'chapters.lessons.title': 1,
        })
        .limit(limit)
        .toArray();

      const cards: (ChatCard & { evidenceId: string })[] = [];
      const courseRefs: CourseRef[] = [];
      const items = [];

      for (const c of courses) {
        const cid = String(c._id);
        const enr = enrollments.find((e) => String(e.courseId) === cid);
        if (!enr) continue;
        const rows = await this.db
          .collection('lesson_progresses')
          .find({ enrollmentId: enr._id })
          .project({ lessonId: 1, status: 1 })
          .toArray();
        const progressMap = new Map(
          rows.map((r) => [String(r.lessonId), String(r.status)]),
        );
        const lessons: { id: string; title: string }[] = (c.chapters ?? [])
          .slice()
          .sort(
            (a: { order: number }, b: { order: number }) => a.order - b.order,
          )
          .flatMap(
            (ch: {
              lessons: { _id: Types.ObjectId; title: string; order: number }[];
            }) =>
              [...(ch.lessons ?? [])]
                .sort((a, b) => a.order - b.order)
                .map((l) => ({ id: String(l._id), title: l.title })),
          );
        const completedCount = lessons.filter(
          (l: { id: string; title: string }) =>
            progressMap.get(l.id) === 'COMPLETED',
        ).length;
        const livePercent =
          lessons.length > 0
            ? Math.round((completedCount / lessons.length) * 100)
            : Number(enr.progressPercent ?? 0);
        const next = accessibleLesson(lessons, progressMap) as {
          id: string;
          title: string;
        } | null;

        courseRefs.push({ id: cid, title: c.title });
        const canOpenLearning =
          c.status === 'APPROVED' || c.status === 'HIDDEN';
        if (cards.length < 8) {
          cards.push({
            evidenceId: cid,
            title: c.title,
            subtitle: !canOpenLearning
              ? 'Đang cập nhật nội dung'
              : (next?.title ?? COURSE_STATUS_VI[c.status] ?? ''),
            progressPercent: livePercent,
            path:
              canOpenLearning && next
                ? `/learn/${cid}?lessonId=${next.id}`
                : '/profile?tab=courses',
            actionLabel: !canOpenLearning
              ? 'Xem trong hồ sơ'
              : livePercent === 100
                ? 'Ôn tập'
                : 'Học tiếp',
          });
        }
        items.push({
          courseId: cid,
          title: c.title,
          courseStatus: COURSE_STATUS_VI[c.status] ?? c.status,
          enrollmentStatus: ENROLLMENT_STATUS_VI[enr.status] ?? enr.status,
          completedLessons: completedCount,
          totalLessons: lessons.length,
          progressPercent: livePercent,
          canOpenLearning,
          nextLessonTitle: canOpenLearning ? (next?.title ?? null) : null,
        });
      }

      return {
        ok: true,
        source: 'Tiến độ học tập cá nhân NextCode',
        data: { total: items.length, courses: items },
        cards,
        courseRefs,
      };
    }

    // action === 'course_students' (INSTRUCTOR chỉ khóa mình phụ trách, ADMIN toàn hệ thống)
    if (principal.role !== 'INSTRUCTOR' && principal.role !== 'ADMIN') {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          'Chỉ Giảng viên (cho khóa phụ trách) hoặc Quản trị viên mới có quyền xem thống kê học viên của khóa học.',
        data: { action: params.action, role: principal.role },
        cards: [],
        courseRefs: [],
      };
    }

    const courseMatch: Record<string, unknown> = {};
    if (principal.role === 'INSTRUCTOR') {
      courseMatch.instructorId = userObjId;
    }
    const reqIds = validObjectIds(params.courseIds);
    if (reqIds.length) {
      courseMatch._id = { $in: reqIds };
    } else if (q) {
      courseMatch.title = { $regex: escapeRegex(q), $options: 'i' };
    }

    const stats = await this.db
      .collection('courses')
      .aggregate<{
        _id: Types.ObjectId;
        title: string;
        status: string;
        type: string;
        totalStudents: number;
        completedStudents: number;
        avgProgress: number;
      }>([
        { $match: courseMatch },
        {
          $lookup: {
            from: 'enrollments',
            localField: '_id',
            foreignField: 'courseId',
            pipeline: [{ $project: { status: 1, progressPercent: 1 } }],
            as: 'enr',
          },
        },
        {
          $project: {
            title: 1,
            status: 1,
            type: 1,
            totalStudents: { $size: '$enr' },
            completedStudents: {
              $size: {
                $filter: {
                  input: '$enr',
                  as: 'e',
                  cond: { $eq: ['$$e.status', 'COMPLETED'] },
                },
              },
            },
            avgProgress: {
              $cond: [
                { $gt: [{ $size: '$enr' }, 0] },
                { $round: [{ $avg: '$enr.progressPercent' }, 1] },
                0,
              ],
            },
          },
        },
        {
          $sort:
            params.sortBy === 'completed_desc'
              ? { completedStudents: -1, totalStudents: -1, _id: 1 }
              : { totalStudents: -1, completedStudents: -1, _id: 1 },
        },
        { $limit: limit },
      ])
      .toArray();

    const cards: (ChatCard & { evidenceId: string })[] = stats
      .slice(0, 8)
      .map((s) => ({
        evidenceId: String(s._id),
        title: s.title,
        subtitle: `${s.totalStudents} học viên · ${s.completedStudents} hoàn thành`,
        path: `/dashboard/courses/${s._id}/students`,
        actionLabel: 'Xem học viên',
      }));

    return {
      ok: true,
      source:
        principal.role === 'INSTRUCTOR'
          ? 'Thống kê học viên trong phạm vi giảng dạy'
          : 'Thống kê học viên toàn hệ thống',
      data: {
        totalCoursesShown: stats.length,
        totalEnrollmentsShown: stats.reduce((a, b) => a + b.totalStudents, 0),
        courses: stats.map((s) => ({
          courseId: String(s._id),
          title: s.title,
          status: COURSE_STATUS_VI[s.status] ?? s.status,
          type: s.type === 'FREE' ? 'Miễn phí' : 'Pro',
          totalStudents: s.totalStudents,
          completedStudents: s.completedStudents,
          avgProgressPercent: s.avgProgress,
        })),
      },
      cards,
      courseRefs: stats.map((s) => ({ id: String(s._id), title: s.title })),
    };
  }

  async queryFinance(
    principal: ChatActor | undefined,
    params: {
      action: 'summary' | 'top_courses' | 'recent_orders';
      from?: string | null;
      to?: string | null;
      status?: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED' | null;
      courseQuery?: string;
      limit?: number;
    },
  ): Promise<ToolResult> {
    if (
      !principal ||
      (principal.role !== 'ADMIN' && principal.role !== 'ACCOUNTANT')
    ) {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          'Số liệu doanh thu và đơn hàng toàn hệ thống chỉ dành cho Quản trị viên hoặc Kế toán. Nếu bạn là Học viên, bạn vẫn có thể xem đơn hàng cá nhân của mình.',
        data: { action: params.action, role: principal?.role ?? 'GUEST' },
        cards: [],
        courseRefs: [],
      };
    }

    const range = parseVnDateRange(params.from, params.to);
    if (range.error) {
      return {
        ok: false,
        source: 'Thống kê đơn hàng & doanh thu NextCode',
        deniedReason: range.error,
        data: {},
        cards: [],
        courseRefs: [],
      };
    }

    const limit = clampLimit(params.limit, 8, 20);
    const hasDateFilter = Boolean(range.start || range.end);
    const dateExpr = (field: string) => ({
      ...(range.start ? { $gte: range.start } : {}),
      ...(range.end ? { $lte: range.end } : {}),
    });

    // Lọc theo tên khóa học nếu có
    let matchedCourseIds: Types.ObjectId[] | undefined;
    if (params.courseQuery?.trim()) {
      const matched = await this.db
        .collection('courses')
        .find({
          title: {
            $regex: escapeRegex(params.courseQuery.trim()),
            $options: 'i',
          },
        })
        .project({ _id: 1 })
        .toArray();
      matchedCourseIds = matched.map((c) => c._id as Types.ObjectId);
      if (!matchedCourseIds.length) {
        return {
          ok: true,
          source: 'Thống kê đơn hàng & doanh thu NextCode',
          data: {
            action: params.action,
            period: { from: params.from ?? null, to: params.to ?? null },
            totalRevenue: 0,
            totalOrders: 0,
            note: `Không tìm thấy khóa học khớp với "${params.courseQuery.trim()}".`,
          },
          cards: [],
          courseRefs: [],
        };
      }
    }

    const baseCard: ChatCard & { evidenceId: string } = {
      evidenceId: 'manage-orders',
      title: 'Đơn hàng & Thanh toán',
      subtitle: 'Quản lý đơn hàng và doanh thu',
      path: '/dashboard/orders',
      actionLabel: 'Mở Đơn hàng & Thanh toán',
    };

    if (params.action === 'summary') {
      // Doanh thu tính đúng theo OrdersService: tổng finalAmount của đơn COMPLETED
      // (khi có khoảng thời gian, lọc theo effectiveDate = paidAt || createdAt)
      const orderMatch: Record<string, unknown> = {};
      if (matchedCourseIds) orderMatch.courseId = { $in: matchedCourseIds };
      if (params.status) orderMatch.status = params.status;

      const orderPipeline: Record<string, unknown>[] = [
        ...(Object.keys(orderMatch).length ? [{ $match: orderMatch }] : []),
        {
          $addFields: {
            effectiveDate: {
              $cond: [
                { $eq: ['$status', 'COMPLETED'] },
                { $ifNull: ['$paidAt', '$createdAt'] },
                '$createdAt',
              ],
            },
          },
        },
        ...(hasDateFilter
          ? [{ $match: { effectiveDate: dateExpr('effectiveDate') } }]
          : []),
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            amount: { $sum: '$finalAmount' },
            discount: { $sum: { $ifNull: ['$discountAmount', 0] } },
          },
        },
      ];

      const txFilter: Record<string, unknown> = { status: 'SUCCESS' };
      if (matchedCourseIds) txFilter.courseId = { $in: matchedCourseIds };
      if (hasDateFilter) txFilter.createdAt = dateExpr('createdAt');

      const [orderGroups, successTransactions] = await Promise.all([
        this.db
          .collection('orders')
          .aggregate<{
            _id: string;
            count: number;
            amount: number;
            discount: number;
          }>(orderPipeline)
          .toArray(),
        this.db
          .collection('payment_transactions')
          .aggregate<{ count: number; amount: number }>([
            { $match: txFilter },
            {
              $group: {
                _id: null,
                count: { $sum: 1 },
                amount: { $sum: '$amount' },
              },
            },
          ])
          .toArray(),
      ]);

      const completed = orderGroups.find((g) => g._id === 'COMPLETED');
      const totalOrders = orderGroups.reduce((s, g) => s + g.count, 0);
      const totalRevenue = completed?.amount ?? 0;
      const totalDiscountOnCompleted = completed?.discount ?? 0;

      return {
        ok: true,
        source: 'Thống kê đơn hàng & doanh thu NextCode',
        data: {
          period: { from: params.from ?? null, to: params.to ?? null },
          totalRevenue,
          totalRevenueFormatted: formatVnd(totalRevenue),
          totalDiscountOnCompleted,
          totalOrders,
          completedOrders: completed?.count ?? 0,
          successfulTransactions: successTransactions[0]?.count ?? 0,
          successfulTransactionAmount: successTransactions[0]?.amount ?? 0,
          byStatus: orderGroups.map((g) => ({
            status: ORDER_STATUS_VI[g._id] ?? g._id,
            count: g.count,
            amount: g.amount,
          })),
        },
        cards: [baseCard],
        courseRefs: [],
      };
    }

    if (params.action === 'top_courses') {
      const match: Record<string, unknown> = { status: 'COMPLETED' };
      if (matchedCourseIds) match.courseId = { $in: matchedCourseIds };

      const rows = await this.db
        .collection('orders')
        .aggregate<{
          _id: Types.ObjectId;
          revenue: number;
          completedOrders: number;
          totalDiscount: number;
        }>([
          { $match: match },
          {
            $addFields: {
              effectiveDate: { $ifNull: ['$paidAt', '$createdAt'] },
            },
          },
          ...(hasDateFilter
            ? [{ $match: { effectiveDate: dateExpr('effectiveDate') } }]
            : []),
          {
            $group: {
              _id: '$courseId',
              revenue: { $sum: '$finalAmount' },
              completedOrders: { $sum: 1 },
              totalDiscount: { $sum: { $ifNull: ['$discountAmount', 0] } },
            },
          },
          { $sort: { revenue: -1, completedOrders: -1 } },
          { $limit: limit },
        ])
        .toArray();

      const courseDocs = rows.length
        ? await this.db
            .collection('courses')
            .find({ _id: { $in: rows.map((r) => r._id) } })
            .project({ title: 1 })
            .toArray()
        : [];
      const titleMap = new Map(courseDocs.map((c) => [String(c._id), c.title]));

      const items = rows.map((r) => ({
        courseId: String(r._id),
        courseTitle: titleMap.get(String(r._id)) ?? 'Khóa học NextCode',
        revenue: r.revenue,
        revenueFormatted: formatVnd(r.revenue),
        completedOrders: r.completedOrders,
        totalDiscount: r.totalDiscount,
      }));

      return {
        ok: true,
        source: 'Thống kê doanh thu theo khóa học NextCode',
        data: {
          period: { from: params.from ?? null, to: params.to ?? null },
          topCourses: items,
        },
        cards: [baseCard],
        courseRefs: items.map((i) => ({
          id: i.courseId,
          title: i.courseTitle,
        })),
      };
    }

    // action === 'recent_orders'
    const filter: Record<string, unknown> = {};
    if (params.status) filter.status = params.status;
    if (matchedCourseIds) filter.courseId = { $in: matchedCourseIds };
    if (hasDateFilter) filter.createdAt = dateExpr('createdAt');

    const orders = await this.db
      .collection('orders')
      .find(filter)
      .project({
        orderCode: 1,
        courseId: 1,
        finalAmount: 1,
        discountAmount: 1,
        couponCode: 1,
        status: 1,
        createdAt: 1,
        paidAt: 1,
      })
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit)
      .toArray();

    const courseIds = [
      ...new Set(orders.map((o) => o.courseId).filter(Boolean)),
    ];
    const courses = courseIds.length
      ? await this.db
          .collection('courses')
          .find({ _id: { $in: courseIds } })
          .project({ title: 1 })
          .toArray()
      : [];
    const titleMap = new Map(courses.map((c) => [String(c._id), c.title]));

    return {
      ok: true,
      source: 'Danh sách đơn hàng NextCode',
      data: {
        period: { from: params.from ?? null, to: params.to ?? null },
        returnedCount: orders.length,
        orders: orders.map((o) => ({
          orderCode: o.orderCode,
          courseTitle: titleMap.get(String(o.courseId)) ?? 'Khóa học NextCode',
          finalAmount: o.finalAmount,
          finalAmountFormatted: formatVnd(o.finalAmount),
          couponCode: o.couponCode ?? null,
          status: ORDER_STATUS_VI[o.status] ?? o.status,
          createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : null,
          paidAt: o.paidAt ? new Date(o.paidAt).toISOString() : null,
        })),
      },
      cards: [baseCard],
      courseRefs: [],
    };
  }

  async queryUsers(
    principal: ChatActor | undefined,
    params: {
      action: 'stats' | 'list';
      role?: 'STUDENT' | 'INSTRUCTOR' | 'ACCOUNTANT' | 'ADMIN' | null;
      status?: 'ACTIVE' | 'PENDING' | 'LOCKED' | null;
      query?: string;
      from?: string | null;
      to?: string | null;
      limit?: number;
    },
  ): Promise<ToolResult> {
    if (!principal || principal.role !== 'ADMIN') {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          'Thống kê và danh sách tài khoản người dùng chỉ dành cho Quản trị viên.',
        data: { role: ROLE_VI[principal?.role ?? 'GUEST'] ?? 'Khách chưa đăng nhập' },
        cards: [],
        courseRefs: [],
      };
    }

    const range = parseVnDateRange(params.from, params.to);
    if (range.error) {
      return {
        ok: false,
        source: 'Thống kê người dùng NextCode',
        deniedReason: range.error,
        data: {},
        cards: [],
        courseRefs: [],
      };
    }

    const filter: Record<string, unknown> = {};
    if (params.role) filter.role = params.role;
    if (params.status) filter.status = params.status;
    if (params.query?.trim()) {
      filter.fullName = {
        $regex: escapeRegex(params.query.trim()),
        $options: 'i',
      };
    }
    if (range.start || range.end) {
      filter.createdAt = {
        ...(range.start ? { $gte: range.start } : {}),
        ...(range.end ? { $lte: range.end } : {}),
      };
    }

    const card: ChatCard & { evidenceId: string } = {
      evidenceId: 'manage-users',
      title: 'Quản lý người dùng',
      subtitle: 'Tài khoản, vai trò và trạng thái',
      path: '/dashboard/users',
      actionLabel: 'Mở Quản lý người dùng',
    };

    if (params.action === 'stats') {
      const [facet] = await this.db
        .collection('users')
        .aggregate<{
          total: { count: number }[];
          byRole: { _id: string; count: number }[];
          byStatus: { _id: string; count: number }[];
        }>([
          { $match: filter },
          {
            $facet: {
              total: [{ $count: 'count' }],
              byRole: [{ $group: { _id: '$role', count: { $sum: 1 } } }],
              byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
            },
          },
        ])
        .toArray();

      return {
        ok: true,
        source: 'Thống kê người dùng NextCode',
        data: {
          totalUsers: facet?.total[0]?.count ?? 0,
          byRole: (facet?.byRole ?? []).map((r) => ({
            role: ROLE_VI[r._id] ?? r._id,
            count: r.count,
          })),
          byStatus: (facet?.byStatus ?? []).map((s) => ({
            status: USER_STATUS_VI[s._id] ?? s._id,
            count: s.count,
          })),
        },
        cards: [card],
        courseRefs: [],
      };
    }

    const limit = clampLimit(params.limit, 10, 20);
    const [totalMatched, rows] = await Promise.all([
      this.db.collection('users').countDocuments(filter),
      this.db
        .collection('users')
        .find(filter)
        .project({ fullName: 1, role: 1, status: 1, createdAt: 1 })
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit)
        .toArray(),
    ]);

    return {
      ok: true,
      source: 'Danh sách người dùng NextCode',
      data: {
        totalMatched,
        returnedCount: rows.length,
        users: rows.map((u) => ({
          fullName: u.fullName,
          role: ROLE_VI[u.role] ?? u.role,
          status: USER_STATUS_VI[u.status] ?? u.status,
          createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : null,
        })),
      },
      cards: [card],
      courseRefs: [],
    };
  }

  async queryCoupons(
    principal: ChatActor | undefined,
    params: {
      action: 'summary' | 'list';
      status?: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ENDED' | null;
      query?: string;
      limit?: number;
    },
  ): Promise<ToolResult> {
    if (!principal || principal.role !== 'ADMIN') {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          'Thông tin quản trị chương trình và mã giảm giá chỉ dành cho Quản trị viên.',
        data: { role: ROLE_VI[principal?.role ?? 'GUEST'] ?? 'Khách chưa đăng nhập' },
        cards: [],
        courseRefs: [],
      };
    }

    const card: ChatCard & { evidenceId: string } = {
      evidenceId: 'manage-coupons',
      title: 'Quản lý mã giảm giá',
      subtitle: 'Chương trình khuyến mãi & lượt sử dụng',
      path: '/dashboard/coupons',
      actionLabel: 'Mở Mã giảm giá',
    };

    const baseFilter: Record<string, unknown> = { deletedAt: null };
    if (params.status) baseFilter.status = params.status;
    if (params.query?.trim()) {
      baseFilter.name = {
        $regex: escapeRegex(params.query.trim()),
        $options: 'i',
      };
    }

    if (params.action === 'summary') {
      const [campaignGroups, totalCodes, redemptionGroups] = await Promise.all([
        this.db
          .collection('coupon_campaigns')
          .aggregate<{ _id: string; count: number }>([
            { $match: baseFilter },
            { $group: { _id: '$status', count: { $sum: 1 } } },
          ])
          .toArray(),
        this.db
          .collection('coupon_codes')
          .countDocuments({ deletedAt: null }),
        this.db
          .collection('coupon_redemptions')
          .aggregate<{ _id: string; count: number; totalDiscount: number }>([
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalDiscount: { $sum: { $ifNull: ['$discountAmount', 0] } },
              },
            },
          ])
          .toArray(),
      ]);

      return {
        ok: true,
        source: 'Thống kê mã giảm giá NextCode',
        data: {
          totalCampaigns: campaignGroups.reduce((s, g) => s + g.count, 0),
          campaignsByStatus: campaignGroups.map((g) => ({
            status: CAMPAIGN_STATUS_VI[g._id] ?? g._id,
            count: g.count,
          })),
          totalCouponCodes: totalCodes,
          redemptionsByStatus: redemptionGroups.map((r) => ({
            status: REDEMPTION_STATUS_VI[r._id] ?? r._id,
            count: r.count,
            totalDiscount: r.totalDiscount,
          })),
        },
        cards: [card],
        courseRefs: [],
      };
    }

    const limit = clampLimit(params.limit, 8, 20);
    const [totalMatched, rows] = await Promise.all([
      this.db.collection('coupon_campaigns').countDocuments(baseFilter),
      this.db
        .collection('coupon_campaigns')
        .find(baseFilter)
        .project({
          name: 1,
          status: 1,
          discountType: 1,
          discountValue: 1,
          startAt: 1,
          endAt: 1,
        })
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit)
        .toArray(),
    ]);

    return {
      ok: true,
      source: 'Danh sách chương trình mã giảm giá NextCode',
      data: {
        totalMatched,
        returnedCount: rows.length,
        campaigns: rows.map((c) => ({
          name: c.name,
          status: CAMPAIGN_STATUS_VI[c.status] ?? c.status,
          discountType: DISCOUNT_TYPE_VI[c.discountType] ?? c.discountType,
          discountValue: c.discountValue,
          startAt: c.startAt ? new Date(c.startAt).toISOString() : null,
          endAt: c.endAt ? new Date(c.endAt).toISOString() : null,
        })),
      },
      cards: [card],
      courseRefs: [],
    };
  }

  async queryModeration(
    principal: ChatActor | undefined,
    params: {
      action: 'summary' | 'list';
      status?: 'PENDING' | 'ESCALATED' | 'RESOLVED' | 'DISMISSED' | null;
      limit?: number;
    },
  ): Promise<ToolResult> {
    if (
      !principal ||
      (principal.role !== 'INSTRUCTOR' && principal.role !== 'ADMIN')
    ) {
      return {
        ok: false,
        source: 'Kiểm soát phân quyền NextCode',
        deniedReason:
          'Dữ liệu báo cáo vi phạm chỉ dành cho Giảng viên (trong phạm vi khóa phụ trách) và Quản trị viên.',
        data: { role: principal?.role ?? 'GUEST' },
        cards: [],
        courseRefs: [],
      };
    }

    const scopeFilter: Record<string, unknown> = {};
    if (principal.role === 'INSTRUCTOR') {
      const ownedCourses = await this.db
        .collection('courses')
        .distinct('_id', { instructorId: new Types.ObjectId(principal.userId) });
      scopeFilter.courseId = { $in: ownedCourses };
      scopeFilter.targetAuthorId = { $ne: new Types.ObjectId(principal.userId) };
    }
    if (params.status) scopeFilter.status = params.status;

    const card: ChatCard & { evidenceId: string } = {
      evidenceId: 'manage-reports',
      title: 'Báo cáo vi phạm',
      subtitle: 'Kiểm duyệt bình luận & đánh giá',
      path: '/dashboard/reports',
      actionLabel: 'Mở Báo cáo vi phạm',
    };

    if (params.action === 'summary') {
      const groups = await this.db
        .collection('reports')
        .aggregate<{ _id: string; count: number }>([
          { $match: scopeFilter },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ])
        .toArray();
      return {
        ok: true,
        source:
          principal.role === 'INSTRUCTOR'
            ? 'Tổng hợp báo cáo vi phạm trong khóa phụ trách'
            : 'Tổng hợp báo cáo vi phạm toàn hệ thống',
        data: {
          totalReports: groups.reduce((s, g) => s + g.count, 0),
          byStatus: groups.map((g) => ({
            status: REPORT_STATUS_VI[g._id] ?? g._id,
            count: g.count,
          })),
        },
        cards: [card],
        courseRefs: [],
      };
    }

    const limit = clampLimit(params.limit, 8, 20);
    const reports = await this.db
      .collection('reports')
      .find(scopeFilter)
      .project({
        courseId: 1,
        targetType: 1,
        reason: 1,
        status: 1,
        createdAt: 1,
      })
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit)
      .toArray();

    const courseIds = [
      ...new Set(reports.map((r) => r.courseId).filter(Boolean)),
    ];
    const courses = courseIds.length
      ? await this.db
          .collection('courses')
          .find({ _id: { $in: courseIds } })
          .project({ title: 1 })
          .toArray()
      : [];
    const titleMap = new Map(courses.map((c) => [String(c._id), c.title]));

    return {
      ok: true,
      source:
        principal.role === 'INSTRUCTOR'
          ? 'Danh sách báo cáo vi phạm trong khóa phụ trách'
          : 'Danh sách báo cáo vi phạm toàn hệ thống',
      data: {
        returnedCount: reports.length,
        reports: reports.map((r) => ({
          courseTitle: titleMap.get(String(r.courseId)) ?? 'Khóa học NextCode',
          targetType: REPORT_TARGET_VI[r.targetType] ?? r.targetType,
          reason: r.reason,
          status: REPORT_STATUS_VI[r.status] ?? r.status,
          createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : null,
        })),
      },
      cards: [card],
      courseRefs: [],
    };
  }

  lookupGuide(
    principal: ChatActor | undefined,
    params: { query: string; topic?: string },
  ): ToolResult {
    const role = principal?.role ?? 'GUEST';
    const { guides } = lookupFeatureGuides(params.query, role, params.topic);
    const cards: (ChatCard & { evidenceId: string })[] = guides
      .filter((g) => g.allowed && g.card)
      .map((g) => ({ ...g.card!, evidenceId: g.id }));

    return {
      ok: true,
      source: 'Hướng dẫn sử dụng hệ thống NextCode',
      data: {
        role: ROLE_VI[role] ?? role,
        guides: guides.map((g) => ({
          title: g.title,
          allowed: g.allowed,
          steps: g.steps,
          deniedReason: g.deniedReason ?? null,
        })),
      },
      cards,
      courseRefs: [],
    };
  }

  private courseSourceLabel(scope: string): string {
    switch (scope) {
      case 'manage':
        return 'Dữ liệu quản trị khóa học NextCode';
      case 'teaching':
        return 'Khóa học được phân công giảng dạy';
      case 'enrolled':
        return 'Khóa học đã đăng ký của bạn';
      default:
        return 'Danh mục khóa học công khai NextCode';
    }
  }

  private scopeSummaryCards(scope: string): (ChatCard & { evidenceId: string })[] {
    if (scope === 'manage' || scope === 'teaching') {
      return [
        {
          evidenceId: `nav-${scope}-courses`,
          title:
            scope === 'manage' ? 'Tất cả khóa học' : 'Khóa học được phân công',
          subtitle: 'Mở trang quản lý khóa học',
          path: '/dashboard/courses',
          actionLabel: 'Mở quản lý khóa học',
        },
      ];
    }
    if (scope === 'enrolled') {
      return [
        {
          evidenceId: 'nav-enrolled-courses',
          title: 'Khóa học của tôi',
          subtitle: 'Danh sách khóa đã đăng ký',
          path: '/profile?tab=courses',
          actionLabel: 'Mở khóa học của tôi',
        },
      ];
    }
    return [
      {
        evidenceId: 'nav-public-courses',
        title: 'Giáo trình & Khóa học',
        subtitle: 'Khám phá toàn bộ khóa học công khai',
        path: '/courses',
        actionLabel: 'Xem danh mục khóa học',
      },
    ];
  }
}
