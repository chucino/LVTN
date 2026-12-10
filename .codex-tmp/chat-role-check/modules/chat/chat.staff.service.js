var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { assertChatAccess } from './chat.access.js';
const statuses = {
    DRAFT: 'Nháp',
    PENDING: 'Chờ duyệt',
    APPROVED: 'Đã xuất bản',
    HIDDEN: 'Đã ẩn',
};
let ChatStaffService = class ChatStaffService {
    db;
    constructor(db) {
        this.db = db;
    }
    async read(actor, kind, query, courseIds = [], excludeIds = [], options = {}) {
        assertChatAccess(kind, actor);
        const match = {};
        if (kind === 'my_teaching' || actor.role === 'INSTRUCTOR')
            match.instructorId = new Types.ObjectId(actor.userId);
        if (kind === 'pending_courses')
            match.status = 'PENDING';
        else if (options.courseStatus)
            match.status = options.courseStatus;
        if (options.courseType && options.courseType !== 'ANY')
            match.type = options.courseType;
        if (query)
            match.title = {
                $regex: query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                $options: 'i',
            };
        if (courseIds.length)
            match._id = {
                $in: courseIds
                    .filter(Types.ObjectId.isValid)
                    .map((id) => new Types.ObjectId(id)),
            };
        if (excludeIds.length)
            match._id = {
                ...match._id,
                $nin: excludeIds
                    .filter(Types.ObjectId.isValid)
                    .map((id) => new Types.ObjectId(id)),
            };
        if (kind === 'finance_summary') {
            const rows = await this.db
                .collection('orders')
                .aggregate([
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        amount: { $sum: '$finalAmount' },
                    },
                },
            ])
                .toArray();
            return [
                {
                    id: 'finance-summary',
                    text: rows
                        .map((r) => `${r._id}: ${r.count} đơn` +
                        (r._id === 'COMPLETED'
                            ? `; doanh thu đã hoàn tất ${new Intl.NumberFormat('vi-VN').format(r.amount)} đồng`
                            : ''))
                        .join('\n') || 'Chưa có đơn hàng.',
                    source: 'Thống kê đơn hàng theo quyền',
                    card: {
                        title: 'Tổng quan đơn hàng',
                        subtitle: 'Số liệu đã lưu',
                        path: '/dashboard/orders',
                        actionLabel: 'Xem đơn hàng',
                    },
                },
            ];
        }
        if (kind === 'system_stats') {
            const [users, courses, students] = await Promise.all([
                this.db.collection('users').countDocuments({}),
                this.db.collection('courses').countDocuments({}),
                this.db.collection('users').countDocuments({ role: 'STUDENT' }),
            ]);
            return [
                {
                    id: 'system-summary',
                    text: `Hệ thống có ${users} tài khoản, ${students} tài khoản học viên và ${courses} khóa học.`,
                    source: 'Thống kê quản trị',
                    card: {
                        title: 'Tổng quan hệ thống',
                        subtitle: 'Thống kê hiện tại',
                        path: '/dashboard',
                        actionLabel: 'Mở tổng quan',
                    },
                },
            ];
        }
        if (kind === 'moderation_summary') {
            const owned = actor.role === 'INSTRUCTOR'
                ? await this.db.collection('courses').distinct('_id', {
                    instructorId: new Types.ObjectId(actor.userId),
                })
                : undefined;
            const rows = await this.db
                .collection('reports')
                .aggregate([
                {
                    $match: owned
                        ? { courseId: { $in: owned }, status: { $ne: 'ESCALATED' } }
                        : {},
                },
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ])
                .toArray();
            return [
                {
                    id: 'moderation-summary',
                    text: rows.map((r) => `${r._id}: ${r.count} báo cáo`).join('\n') ||
                        'Không có báo cáo trong phạm vi bạn phụ trách.',
                    source: 'Tổng hợp báo cáo trong phạm vi phụ trách',
                    card: {
                        title: 'Báo cáo vi phạm',
                        subtitle: 'Chỉ số tổng hợp',
                        path: '/dashboard/reports',
                        actionLabel: 'Xem báo cáo',
                    },
                },
            ];
        }
        const collection = this.db.collection('courses');
        const source = 'Dữ liệu khóa học theo quyền phụ trách';
        if (options.view === 'count' && kind !== 'teaching_students') {
            const courseCount = await collection.countDocuments(match);
            return [
                {
                    id: 'course-count',
                    text: `${courseCount} khóa học`,
                    source,
                    courseCount,
                },
            ];
        }
        const detail = options.view === 'detail' && (!!query || courseIds.length > 0);
        const courses = await collection
            .find(match)
            .project({
            title: 1,
            type: 1,
            status: 1,
            ...(detail
                ? {
                    totalChapters: 1,
                    totalLessons: 1,
                    description: 1,
                    'chapters.title': 1,
                }
                : {}),
        })
            .sort({ _id: 1 })
            .limit(3)
            .toArray();
        const result = [];
        for (const c of courses) {
            const data = [
                `Trạng thái: ${statuses[c.status] ?? c.status}.`,
                `Loại khóa: ${c.type === 'FREE' ? 'Miễn phí' : 'Pro'}.`,
            ];
            if (detail) {
                data.push(`${c.totalChapters ?? 0} chương · ${c.totalLessons ?? 0} bài học.`);
                if (c.description)
                    data.push(String(c.description).slice(0, 1000));
                const chapters = (c.chapters ?? [])
                    .slice(0, 8)
                    .map((chapter) => chapter.title);
                if (chapters.length)
                    data.push(`Chương học: ${chapters.join(', ')}.`);
            }
            if (kind === 'teaching_students') {
                const [total, complete] = await Promise.all([
                    this.db.collection('enrollments').countDocuments({ courseId: c._id }),
                    this.db
                        .collection('enrollments')
                        .countDocuments({ courseId: c._id, status: 'COMPLETED' }),
                ]);
                data.push(`Có ${total} lượt đăng ký, ${complete} học viên đã hoàn thành khóa.`);
            }
            result.push({
                id: String(c._id),
                text: data.join('\n'),
                source,
                card: {
                    title: c.title,
                    subtitle: statuses[c.status] ?? c.status,
                    path: kind === 'teaching_students'
                        ? `/dashboard/courses/${c._id}/students`
                        : `/dashboard/courses/${c._id}/edit`,
                    actionLabel: kind === 'teaching_students'
                        ? 'Xem học viên'
                        : actor.role === 'INSTRUCTOR'
                            ? 'Xem khóa giảng dạy'
                            : 'Mở quản lý khóa',
                },
            });
        }
        return result;
    }
};
ChatStaffService = __decorate([
    Injectable(),
    __param(0, InjectConnection()),
    __metadata("design:paramtypes", [Function])
], ChatStaffService);
export { ChatStaffService };
//# sourceMappingURL=chat.staff.service.js.map