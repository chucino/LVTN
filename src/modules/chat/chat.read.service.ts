import { topicPattern, topicRelation, relatedRank } from './chat.related.js';
import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Types } from 'mongoose';
// Type-only: Mongoose CommonJS does not expose Connection as an ESM named export.
import type { Connection } from 'mongoose';
import { accessibleLesson, type Evidence } from './chat.policy.js';
@Injectable()
export class ChatReadService {
  constructor(@InjectConnection() private readonly db: Connection) {}
  async actor(userId: string) {
    if (!Types.ObjectId.isValid(userId)) throw new ForbiddenException();
    const user = await this.db
      .collection('users')
      .findOne(
        { _id: new Types.ObjectId(userId) },
        { projection: { status: 1, role: 1 } },
      );
    if (!user || user.status !== 'ACTIVE')
      throw new ForbiddenException('Tài khoản không khả dụng');
    return user;
  }
  async read(
    userId: string,
    kind: string,
    query: string,
    lessonId?: string,
    options: {
      excludeIds?: string[];
      courseIds?: string[];
      courseType?: 'ANY' | 'FREE' | 'PRO';
    } = {},
  ): Promise<Evidence[]> {
    await this.actor(userId);
    const studentId = new Types.ObjectId(userId);
    if (kind === 'orders' || kind === 'certificates') {
      const rows = await this.db
        .collection(kind)
        .find({ studentId })
        .project(
          kind === 'orders'
            ? { orderCode: 1, status: 1, finalAmount: 1 }
            : { certificateCode: 1, status: 1 },
        )
        .sort({ _id: -1 })
        .limit(6)
        .toArray();
      return rows.map((r) => ({
        id: String(r._id),
        text:
          kind === 'orders'
            ? `Đơn ${r.orderCode}: ${r.status}; ${r.finalAmount} VND (trạng thái đã lưu).`
            : `Chứng chỉ ${r.certificateCode}: ${r.status}.`,
        source: 'Dữ liệu cá nhân NextCode',
        card: {
          title: kind === 'orders' ? r.orderCode : r.certificateCode,
          subtitle: r.status,
          path: `/profile?tab=${kind}`,
        },
      }));
    }
    if (
      kind === 'course_details' &&
      !query.trim() &&
      !options.courseIds?.length
    )
      return [];
    if (kind === 'continue' && !query.trim()) return [];
    const publicLookup = ['courses', 'recommend', 'course_details'].includes(
      kind,
    );
    const enrolledIds = publicLookup
      ? await this.db
          .collection('enrollments')
          .distinct('courseId', { studentId })
      : [];
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const enrollments = publicLookup
      ? []
      : await this.db
          .collection('enrollments')
          .find({ studentId })
          .project({ courseId: 1, lastLessonId: 1, progressPercent: 1 })
          .limit(200)
          .toArray();
    const filter: Record<string, unknown> = { status: 'APPROVED' };
    if (query) {
      if (['courses', 'recommend'].includes(kind)) {
        const match = { $regex: topicPattern(query.trim()), $options: 'i' };
        filter.$or = [
          { title: match },
          { description: match },
          { learningOutcomes: match },
        ];
      } else filter.title = { $regex: escaped, $options: 'i' };
    }
    if (publicLookup && options.courseType && options.courseType !== 'ANY')
      filter.type = options.courseType;
    const validIds = (ids: string[]) =>
      ids
        .filter((id) => Types.ObjectId.isValid(id))
        .map((id) => new Types.ObjectId(id));
    if (kind === 'my_courses')
      filter._id = { $in: enrollments.map((e) => e.courseId) };
    if (kind === 'recommend')
      filter._id = {
        $nin: [...enrolledIds, ...validIds(options.excludeIds ?? [])],
      };
    if (kind === 'courses' && options.excludeIds?.length)
      filter._id = { $nin: validIds(options.excludeIds) };
    if (kind === 'course_details' && options.courseIds?.length) {
      filter._id = { $in: validIds(options.courseIds) };
      delete filter.title;
    }
    // Public queries never load lesson bodies, URLs, answers or private progress.
    const projection = publicLookup
      ? {
          title: 1,
          type: 1,
          description: 1,
          totalChapters: 1,
          totalLessons: 1,
          level: 1,
          learningOutcomes: 1,
          requirements: 1,
          price: 1,
          discountPrice: 1,
        }
      : { title: 1, chapters: 1 };
    let courses = await this.db
      .collection('courses')
      .find(filter)
      .project(projection)
      .sort(kind === 'recommend' ? { avgRating: -1, _id: 1 } : { _id: 1 })
      .limit(publicLookup ? 3 : 6)
      .toArray();
    let alternative:
      { topic: string; reason: string; matchedTerms: string[] } | undefined;
    let relationMatches = new Map<string, string[]>();
    if (
      !courses.length &&
      query.trim() &&
      ['courses', 'recommend'].includes(kind)
    ) {
      const relation = topicRelation(query);
      if (relation) {
        const relatedFilter = { ...filter };
        delete relatedFilter.title;
        // Reuse all access/type/exclusion filters. Only the topic condition changes.
        const pattern = relation.terms.map(topicPattern).join('|');
        relatedFilter.$or = [
          { title: { $regex: pattern, $options: 'i' } },
          { description: { $regex: pattern, $options: 'i' } },
          { learningOutcomes: { $regex: pattern, $options: 'i' } },
        ];
        const candidates = await this.db
          .collection('courses')
          .find(relatedFilter)
          .project(projection)
          .sort({ _id: 1 })
          .limit(150)
          .toArray();
        const ranked = candidates
          .map((course) => ({
            course,
            ...relatedRank(
              String(course.title ?? ''),
              String(course.description ?? ''),
              course.learningOutcomes ?? [],
              relation,
            ),
          }))
          .filter((r) => r.score > 0)
          .sort(
            (a, b) =>
              b.score - a.score ||
              String(a.course._id).localeCompare(String(b.course._id)),
          )
          .slice(0, 3);
        courses = ranked.map((r) => r.course);
        relationMatches = new Map(
          ranked.map((r) => [String(r.course._id), r.matches]),
        );
        alternative = {
          topic: query,
          reason: relation.explanation,
          matchedTerms: [],
        };
      }
    }
    const result: Evidence[] = [];
    for (const c of courses) {
      const cid = String(c._id);
      const enrollment = enrollments.find((e) => String(e.courseId) === cid);
      if (publicLookup) {
        const type = c.type === 'FREE' ? 'Free (miễn phí)' : 'Pro (trả phí)';
        const description =
          typeof c.description === 'string' && c.description.trim()
            ? c.description.trim()
            : 'Khóa học chưa có mô tả công khai.';
        const isDetail = kind === 'course_details';
        const facts = [
          ...(kind === 'recommend' ? ['Bạn chưa đăng ký khóa học này.'] : []),
          `Loại khóa: ${type}.`,
          `Cấp độ: ${c.level ?? 'Chưa cập nhật'}.`,
          `${c.totalChapters ?? 0} chương · ${c.totalLessons ?? 0} bài học.`,
          isDetail ? description.slice(0, 3000) : description.slice(0, 240),
        ];
        if (isDetail && c.learningOutcomes?.length)
          facts.push(
            'Nội dung đạt được: ' +
              c.learningOutcomes.slice(0, 6).join('; ') +
              '.',
          );
        if (isDetail && c.requirements)
          facts.push(
            'Yêu cầu đầu vào: ' + String(c.requirements).slice(0, 600),
          );
        if (c.type === 'PRO')
          facts.push(
            'Học phí: ' +
              new Intl.NumberFormat('vi-VN').format(
                c.discountPrice ?? c.price ?? 0,
              ) +
              ' đồng.',
          );
        result.push({
          id: cid,
          text:
            (alternative
              ? `Gợi ý thay thế cho “${query}”. ${alternative.reason}\nLý do liên quan: thông tin công khai có đề cập ${(relationMatches.get(cid) ?? []).join(', ')}.\n`
              : '') + facts.join('\n'),
          source: 'Thông tin khóa học công khai NextCode',
          ...(alternative
            ? {
                alternative: {
                  ...alternative,
                  matchedTerms: relationMatches.get(cid) ?? [],
                },
              }
            : {}),
          card: {
            title: c.title,
            subtitle: type,
            path: `/courses/${cid}`,
            actionLabel: 'Xem chi tiết',
          },
        });
        continue;
      }
      if (!enrollment) {
        result.push({
          id: cid,
          text: `Bạn chưa đăng ký khóa “${c.title}”. Hãy mở trang chi tiết để xem điều kiện đăng ký.`,
          source: 'Danh mục NextCode',
          card: {
            title: c.title,
            subtitle: 'Chưa đăng ký',
            path: `/courses/${cid}`,
            actionLabel: 'Xem chi tiết',
          },
        });
        continue;
      }
      const rows = await this.db
        .collection('lesson_progresses')
        .find({ enrollmentId: enrollment._id })
        .project({ lessonId: 1, status: 1 })
        .toArray();
      const progress = new Map(
        rows.map((r) => [String(r.lessonId), String(r.status)]),
      );
      const lessons = (c.chapters ?? [])
        .sort((a: { order: number }, b: { order: number }) => a.order - b.order)
        .flatMap(
          (ch: {
            lessons: { _id: Types.ObjectId; title: string; order: number }[];
          }) =>
            [...ch.lessons]
              .sort((a, b) => a.order - b.order)
              .map((l) => ({ id: String(l._id), title: l.title })),
        );
      const next = accessibleLesson(lessons, progress, lessonId) as {
        id: string;
        title: string;
      } | null;
      result.push({
        id: cid,
        text: next
          ? `${c.title}: ${enrollment.progressPercent}% hoàn thành. Bài có thể học: ${next.title}.`
          : 'Bài học chưa được mở hoặc không tồn tại trong khóa học.',
        source: 'Tiến độ cá nhân NextCode',
        card: next
          ? {
              title: c.title,
              subtitle: next.title,
              progressPercent: enrollment.progressPercent,
              actionLabel:
                enrollment.progressPercent === 100 ? 'Ôn tập' : 'Học tiếp',
              path: `/learn/${cid}?lessonId=${next.id}`,
            }
          : undefined,
      });
    }
    return result;
  }
}
