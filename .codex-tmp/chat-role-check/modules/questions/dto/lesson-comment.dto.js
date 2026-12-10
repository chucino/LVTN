var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength, } from 'class-validator';
import { Role } from '../../../common/constants/roles.enum.js';
import { CommentReactionType, CommentVisibilityStatus, } from '../schemas/lesson-comment.schema.js';
import { ReportActionType, ReportStatus, ReportTargetType, } from '../schemas/report.schema.js';
export class CreateLessonCommentDto {
    content;
    parentId;
    replyToUserId;
}
__decorate([
    ApiProperty({
        example: 'Cho em hỏi tại sao biến này lại nằm trong phạm vi closure ạ?',
        description: 'Nội dung bình luận hoặc câu trả lời (1..2000 ký tự)',
    }),
    IsString(),
    IsNotEmpty({ message: 'Nội dung bình luận không được để trống' }),
    MinLength(1, { message: 'Nội dung bình luận tối thiểu 1 ký tự' }),
    MaxLength(2000, { message: 'Nội dung bình luận tối đa 2000 ký tự' }),
    __metadata("design:type", String)
], CreateLessonCommentDto.prototype, "content", void 0);
__decorate([
    ApiPropertyOptional({
        example: '6650c1f6f2f4f6e4c8bfe999',
        description: 'ID của bình luận gốc nếu đây là câu trả lời (phản hồi)',
    }),
    IsOptional(),
    IsMongoId({ message: 'parentId không hợp lệ' }),
    __metadata("design:type", String)
], CreateLessonCommentDto.prototype, "parentId", void 0);
__decorate([
    ApiPropertyOptional({
        example: '6650c1f6f2f4f6e4c8bfe111',
        description: 'ID của người dùng được gắn thẻ @Tên khi phản hồi',
    }),
    IsOptional(),
    IsMongoId({ message: 'replyToUserId không hợp lệ' }),
    __metadata("design:type", String)
], CreateLessonCommentDto.prototype, "replyToUserId", void 0);
export class ToggleCommentReactionDto {
    type;
}
__decorate([
    ApiProperty({
        enum: CommentReactionType,
        example: CommentReactionType.LIKE,
        description: 'Loại biểu cảm (LIKE)',
    }),
    IsEnum(CommentReactionType, { message: 'Loại biểu cảm không hợp lệ' }),
    __metadata("design:type", String)
], ToggleCommentReactionDto.prototype, "type", void 0);
export class ReportLessonCommentDto {
    reason;
}
__decorate([
    ApiProperty({
        example: 'Bình luận spam hoặc quảng cáo không liên quan bài học',
        description: 'Lý do báo cáo bình luận vi phạm',
    }),
    IsString(),
    IsNotEmpty({ message: 'Vui lòng chọn hoặc nhập lý do báo cáo' }),
    MaxLength(500, { message: 'Lý do báo cáo tối đa 500 ký tự' }),
    __metadata("design:type", String)
], ReportLessonCommentDto.prototype, "reason", void 0);
export class ResolveReportDto {
    action;
    note;
    severeViolation;
}
__decorate([
    ApiProperty({
        enum: ReportActionType,
        example: ReportActionType.DELETE_AND_REMIND,
        description: 'Hành động xử lý: DISMISS (Bỏ qua), DELETE_AND_REMIND (Xóa mềm bình luận & nhắc nhở, +1 vi phạm), ESCALATE (Chuyển lên Admin - chỉ Giảng viên), APPLY_PENALTY (Xử lý vi phạm & áp dụng hình phạt tự động - chỉ Admin)',
    }),
    IsEnum(ReportActionType, { message: 'Hành động xử lý không hợp lệ' }),
    __metadata("design:type", String)
], ResolveReportDto.prototype, "action", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'Bình luận chứa nội dung quảng cáo không phù hợp với bài học.',
        description: 'Ghi chú xử lý / lời nhắc gửi tới người dùng',
    }),
    IsOptional(),
    IsString(),
    MaxLength(500, { message: 'Ghi chú xử lý tối đa 500 ký tự' }),
    __metadata("design:type", String)
], ResolveReportDto.prototype, "note", void 0);
__decorate([
    ApiPropertyOptional({
        example: false,
        description: 'Vi phạm đặc biệt nghiêm trọng: Admin đình chỉ tài khoản ngay (chỉ áp dụng cho APPLY_PENALTY)',
    }),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], ResolveReportDto.prototype, "severeViolation", void 0);
export class ManageReportsQueryDto {
    courseId;
    status;
}
__decorate([
    ApiPropertyOptional({
        example: '6650c1f6f2f4f6e4c8bfe125',
        description: 'Lọc theo khóa học',
    }),
    IsOptional(),
    IsMongoId({ message: 'courseId không hợp lệ' }),
    __metadata("design:type", String)
], ManageReportsQueryDto.prototype, "courseId", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'PENDING',
        description: 'Lọc theo trạng thái xử lý (ALL | PENDING | RESOLVED | DISMISSED)',
    }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ManageReportsQueryDto.prototype, "status", void 0);
export class CommentAuthorDto {
    id;
    fullName;
    avatar;
    role;
    isCourseAuthor;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe111' }),
    __metadata("design:type", String)
], CommentAuthorDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Quang' }),
    __metadata("design:type", String)
], CommentAuthorDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], CommentAuthorDto.prototype, "avatar", void 0);
__decorate([
    ApiProperty({ enum: Role, example: Role.STUDENT }),
    __metadata("design:type", String)
], CommentAuthorDto.prototype, "role", void 0);
__decorate([
    ApiPropertyOptional({
        example: false,
        description: 'True khi người bình luận chính là Giảng viên được phân công phụ trách khóa học này (hiển thị nhãn TÁC GIẢ)',
    }),
    __metadata("design:type", Boolean)
], CommentAuthorDto.prototype, "isCourseAuthor", void 0);
export class CommentReplyToUserDto {
    userId;
    fullName;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe111' }),
    __metadata("design:type", String)
], CommentReplyToUserDto.prototype, "userId", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Quang' }),
    __metadata("design:type", String)
], CommentReplyToUserDto.prototype, "fullName", void 0);
export class CommentReactionSummaryItemDto {
    type;
    count;
}
__decorate([
    ApiProperty({ enum: CommentReactionType }),
    __metadata("design:type", String)
], CommentReactionSummaryItemDto.prototype, "type", void 0);
__decorate([
    ApiProperty({ example: 2 }),
    __metadata("design:type", Number)
], CommentReactionSummaryItemDto.prototype, "count", void 0);
export class LessonCommentItemDto {
    id;
    courseId;
    lessonId;
    parentId;
    replyToUser;
    author;
    content;
    visibilityStatus;
    totalReactions;
    reactionSummary;
    myReaction;
    isReportedByMe;
    reportsCount;
    canDelete;
    createdAt;
    replies;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe888' }),
    __metadata("design:type", String)
], LessonCommentItemDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    __metadata("design:type", String)
], LessonCommentItemDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe201' }),
    __metadata("design:type", String)
], LessonCommentItemDto.prototype, "lessonId", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], LessonCommentItemDto.prototype, "parentId", void 0);
__decorate([
    ApiProperty({ type: () => CommentReplyToUserDto, nullable: true }),
    __metadata("design:type", Object)
], LessonCommentItemDto.prototype, "replyToUser", void 0);
__decorate([
    ApiProperty({ type: () => CommentAuthorDto }),
    __metadata("design:type", CommentAuthorDto)
], LessonCommentItemDto.prototype, "author", void 0);
__decorate([
    ApiProperty({ example: 'Bài giảng rất dễ hiểu, cảm ơn thầy!' }),
    __metadata("design:type", String)
], LessonCommentItemDto.prototype, "content", void 0);
__decorate([
    ApiProperty({
        enum: CommentVisibilityStatus,
        example: CommentVisibilityStatus.VISIBLE,
    }),
    __metadata("design:type", String)
], LessonCommentItemDto.prototype, "visibilityStatus", void 0);
__decorate([
    ApiProperty({ example: 3 }),
    __metadata("design:type", Number)
], LessonCommentItemDto.prototype, "totalReactions", void 0);
__decorate([
    ApiProperty({ type: () => [CommentReactionSummaryItemDto] }),
    __metadata("design:type", Array)
], LessonCommentItemDto.prototype, "reactionSummary", void 0);
__decorate([
    ApiProperty({
        enum: CommentReactionType,
        nullable: true,
        example: CommentReactionType.LIKE,
    }),
    __metadata("design:type", Object)
], LessonCommentItemDto.prototype, "myReaction", void 0);
__decorate([
    ApiProperty({ example: false }),
    __metadata("design:type", Boolean)
], LessonCommentItemDto.prototype, "isReportedByMe", void 0);
__decorate([
    ApiProperty({ example: 0 }),
    __metadata("design:type", Number)
], LessonCommentItemDto.prototype, "reportsCount", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], LessonCommentItemDto.prototype, "canDelete", void 0);
__decorate([
    ApiProperty({ example: '2026-11-12T17:00:00.000Z' }),
    __metadata("design:type", String)
], LessonCommentItemDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ type: () => [LessonCommentItemDto] }),
    __metadata("design:type", Array)
], LessonCommentItemDto.prototype, "replies", void 0);
export class LessonCommentsResponseDto {
    courseId;
    lessonId;
    totalComments;
    totalRootComments;
    myCommentBannedUntil;
    items;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    __metadata("design:type", String)
], LessonCommentsResponseDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe201' }),
    __metadata("design:type", String)
], LessonCommentsResponseDto.prototype, "lessonId", void 0);
__decorate([
    ApiProperty({ example: 47 }),
    __metadata("design:type", Number)
], LessonCommentsResponseDto.prototype, "totalComments", void 0);
__decorate([
    ApiProperty({ example: 18 }),
    __metadata("design:type", Number)
], LessonCommentsResponseDto.prototype, "totalRootComments", void 0);
__decorate([
    ApiProperty({
        example: null,
        nullable: true,
        description: 'Thời điểm hết hạn cấm bình luận của người dùng hiện tại (null nếu không bị cấm)',
    }),
    __metadata("design:type", Object)
], LessonCommentsResponseDto.prototype, "myCommentBannedUntil", void 0);
__decorate([
    ApiProperty({ type: () => [LessonCommentItemDto] }),
    __metadata("design:type", Array)
], LessonCommentsResponseDto.prototype, "items", void 0);
export class ViolationHistoryItemDto {
    reason;
    actionTaken;
    penaltySummary;
    resolvedAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ViolationHistoryItemDto.prototype, "reason", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ViolationHistoryItemDto.prototype, "actionTaken", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ViolationHistoryItemDto.prototype, "penaltySummary", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ViolationHistoryItemDto.prototype, "resolvedAt", void 0);
export class ReportQueueItemDto {
    id;
    targetType;
    targetId;
    courseId;
    courseTitle;
    lessonId;
    lessonTitle;
    reporter;
    targetAuthor;
    targetAuthorViolationCount;
    targetAuthorCommentBannedUntil;
    targetAuthorStatus;
    duplicateReportCount;
    targetAuthorViolationHistory;
    commentContent;
    commentVisibilityStatus;
    reason;
    status;
    escalatedToAdmin;
    actionTaken;
    moderationNote;
    resolvedBy;
    resolvedAt;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ enum: ReportTargetType }),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "targetType", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "targetId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "courseTitle", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "lessonId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "lessonTitle", void 0);
__decorate([
    ApiProperty({ type: () => CommentAuthorDto }),
    __metadata("design:type", CommentAuthorDto)
], ReportQueueItemDto.prototype, "reporter", void 0);
__decorate([
    ApiProperty({ type: () => CommentAuthorDto }),
    __metadata("design:type", CommentAuthorDto)
], ReportQueueItemDto.prototype, "targetAuthor", void 0);
__decorate([
    ApiProperty({ example: 0 }),
    __metadata("design:type", Number)
], ReportQueueItemDto.prototype, "targetAuthorViolationCount", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], ReportQueueItemDto.prototype, "targetAuthorCommentBannedUntil", void 0);
__decorate([
    ApiProperty({ example: 'ACTIVE' }),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "targetAuthorStatus", void 0);
__decorate([
    ApiProperty({ example: 1, description: 'Số học viên cùng báo cáo bình luận này' }),
    __metadata("design:type", Number)
], ReportQueueItemDto.prototype, "duplicateReportCount", void 0);
__decorate([
    ApiProperty({
        type: () => [ViolationHistoryItemDto],
        description: 'Lịch sử vi phạm gần nhất của tác giả bình luận (chỉ Admin nhận)',
    }),
    __metadata("design:type", Array)
], ReportQueueItemDto.prototype, "targetAuthorViolationHistory", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "commentContent", void 0);
__decorate([
    ApiProperty({ enum: CommentVisibilityStatus }),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "commentVisibilityStatus", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "reason", void 0);
__decorate([
    ApiProperty({ enum: ReportStatus }),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "status", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ReportQueueItemDto.prototype, "escalatedToAdmin", void 0);
__decorate([
    ApiProperty({ enum: ReportActionType, nullable: true }),
    __metadata("design:type", Object)
], ReportQueueItemDto.prototype, "actionTaken", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], ReportQueueItemDto.prototype, "moderationNote", void 0);
__decorate([
    ApiProperty({ type: () => CommentAuthorDto, nullable: true }),
    __metadata("design:type", Object)
], ReportQueueItemDto.prototype, "resolvedBy", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], ReportQueueItemDto.prototype, "resolvedAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ReportQueueItemDto.prototype, "createdAt", void 0);
export class ManageReportsResponseDto {
    items;
    summary;
    courses;
}
__decorate([
    ApiProperty({ type: () => [ReportQueueItemDto] }),
    __metadata("design:type", Array)
], ManageReportsResponseDto.prototype, "items", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], ManageReportsResponseDto.prototype, "summary", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Array)
], ManageReportsResponseDto.prototype, "courses", void 0);
export class NotificationItemDto {
    id;
    type;
    title;
    message;
    courseId;
    lessonId;
    isRead;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "type", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "title", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "message", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], NotificationItemDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], NotificationItemDto.prototype, "lessonId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], NotificationItemDto.prototype, "isRead", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "createdAt", void 0);
//# sourceMappingURL=lesson-comment.dto.js.map