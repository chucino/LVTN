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
import { CommentReportSchema, CommentVisibilityStatus, } from '../../questions/schemas/lesson-comment.schema.js';
let CourseReview = class CourseReview {
    courseId;
    studentId;
    rating;
    comment;
    hasComment;
    visibilityStatus;
    moderationNote;
    violationRecorded;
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
], CourseReview.prototype, "courseId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], CourseReview.prototype, "studentId", void 0);
__decorate([
    Prop({ required: true, min: 1, max: 5 }),
    __metadata("design:type", Number)
], CourseReview.prototype, "rating", void 0);
__decorate([
    Prop({ type: String, default: '', trim: true, maxlength: 2000 }),
    __metadata("design:type", String)
], CourseReview.prototype, "comment", void 0);
__decorate([
    Prop({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], CourseReview.prototype, "hasComment", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(CommentVisibilityStatus),
        default: CommentVisibilityStatus.VISIBLE,
        index: true,
    }),
    __metadata("design:type", String)
], CourseReview.prototype, "visibilityStatus", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], CourseReview.prototype, "moderationNote", void 0);
__decorate([
    Prop({ type: Boolean, default: false }),
    __metadata("design:type", Boolean)
], CourseReview.prototype, "violationRecorded", void 0);
__decorate([
    Prop({ type: [CommentReportSchema], default: [] }),
    __metadata("design:type", Array)
], CourseReview.prototype, "reports", void 0);
CourseReview = __decorate([
    Schema({
        timestamps: true,
        collection: 'course_reviews',
    })
], CourseReview);
export { CourseReview };
export const CourseReviewSchema = SchemaFactory.createForClass(CourseReview);
CourseReviewSchema.index({ courseId: 1, studentId: 1 }, { unique: true });
CourseReviewSchema.index({
    courseId: 1,
    visibilityStatus: 1,
    hasComment: -1,
    createdAt: -1,
});
//# sourceMappingURL=course-review.schema.js.map