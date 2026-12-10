var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
export var CommentReactionType;
(function (CommentReactionType) {
    CommentReactionType["LIKE"] = "LIKE";
    CommentReactionType["LOVE"] = "LOVE";
    CommentReactionType["CARE"] = "CARE";
    CommentReactionType["HAHA"] = "HAHA";
    CommentReactionType["WOW"] = "WOW";
    CommentReactionType["SAD"] = "SAD";
    CommentReactionType["ANGRY"] = "ANGRY";
})(CommentReactionType || (CommentReactionType = {}));
export var CommentVisibilityStatus;
(function (CommentVisibilityStatus) {
    CommentVisibilityStatus["VISIBLE"] = "VISIBLE";
    CommentVisibilityStatus["HIDDEN"] = "HIDDEN";
})(CommentVisibilityStatus || (CommentVisibilityStatus = {}));
let CommentReplyToUser = class CommentReplyToUser {
    userId;
    fullName;
};
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", Types.ObjectId)
], CommentReplyToUser.prototype, "userId", void 0);
__decorate([
    Prop({ type: String, required: true, trim: true }),
    __metadata("design:type", String)
], CommentReplyToUser.prototype, "fullName", void 0);
CommentReplyToUser = __decorate([
    Schema({ _id: false })
], CommentReplyToUser);
export { CommentReplyToUser };
export const CommentReplyToUserSchema = SchemaFactory.createForClass(CommentReplyToUser);
let CommentReaction = class CommentReaction {
    userId;
    type;
};
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", Types.ObjectId)
], CommentReaction.prototype, "userId", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(CommentReactionType),
        required: true,
    }),
    __metadata("design:type", String)
], CommentReaction.prototype, "type", void 0);
CommentReaction = __decorate([
    Schema({ _id: false })
], CommentReaction);
export { CommentReaction };
export const CommentReactionSchema = SchemaFactory.createForClass(CommentReaction);
let CommentReport = class CommentReport {
    userId;
    reason;
    createdAt;
};
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", Types.ObjectId)
], CommentReport.prototype, "userId", void 0);
__decorate([
    Prop({ type: String, required: true, trim: true }),
    __metadata("design:type", String)
], CommentReport.prototype, "reason", void 0);
__decorate([
    Prop({ type: Date, required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], CommentReport.prototype, "createdAt", void 0);
CommentReport = __decorate([
    Schema({ _id: false })
], CommentReport);
export { CommentReport };
export const CommentReportSchema = SchemaFactory.createForClass(CommentReport);
let LessonComment = class LessonComment {
    courseId;
    lessonId;
    parentId;
    replyToUser;
    authorId;
    content;
    visibilityStatus;
    moderationNote;
    violationRecorded;
    reactions;
    reports;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Course',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], LessonComment.prototype, "courseId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], LessonComment.prototype, "lessonId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'LessonComment',
        default: null,
        index: true,
    }),
    __metadata("design:type", Object)
], LessonComment.prototype, "parentId", void 0);
__decorate([
    Prop({
        type: CommentReplyToUserSchema,
        default: null,
    }),
    __metadata("design:type", Object)
], LessonComment.prototype, "replyToUser", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], LessonComment.prototype, "authorId", void 0);
__decorate([
    Prop({ type: String, required: true, trim: true, maxlength: 2000 }),
    __metadata("design:type", String)
], LessonComment.prototype, "content", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(CommentVisibilityStatus),
        default: CommentVisibilityStatus.VISIBLE,
        index: true,
    }),
    __metadata("design:type", String)
], LessonComment.prototype, "visibilityStatus", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], LessonComment.prototype, "moderationNote", void 0);
__decorate([
    Prop({ type: Boolean, default: false }),
    __metadata("design:type", Boolean)
], LessonComment.prototype, "violationRecorded", void 0);
__decorate([
    Prop({ type: [CommentReactionSchema], default: [] }),
    __metadata("design:type", Array)
], LessonComment.prototype, "reactions", void 0);
__decorate([
    Prop({ type: [CommentReportSchema], default: [] }),
    __metadata("design:type", Array)
], LessonComment.prototype, "reports", void 0);
LessonComment = __decorate([
    Schema({
        timestamps: true,
        collection: 'lesson_comments',
    })
], LessonComment);
export { LessonComment };
export const LessonCommentSchema = SchemaFactory.createForClass(LessonComment);
LessonCommentSchema.index({
    courseId: 1,
    lessonId: 1,
    parentId: 1,
    createdAt: -1,
});
//# sourceMappingURL=lesson-comment.schema.js.map