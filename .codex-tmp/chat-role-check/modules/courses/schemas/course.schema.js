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
import { COURSE_LEVELS } from '../../../common/constants/course-level.constant.js';
import { CourseStatus, CourseType, } from '../../../common/constants/course.enum.js';
import { Category } from './category.schema.js';
let QuizQuestion = class QuizQuestion {
    _id;
    content;
    options;
    correctOption;
    explanation;
};
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], QuizQuestion.prototype, "content", void 0);
__decorate([
    Prop({ type: [String], required: true }),
    __metadata("design:type", Array)
], QuizQuestion.prototype, "options", void 0);
__decorate([
    Prop({ required: true, min: 0 }),
    __metadata("design:type", Number)
], QuizQuestion.prototype, "correctOption", void 0);
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], QuizQuestion.prototype, "explanation", void 0);
QuizQuestion = __decorate([
    Schema({ _id: true })
], QuizQuestion);
export { QuizQuestion };
export const QuizQuestionSchema = SchemaFactory.createForClass(QuizQuestion);
let Lesson = class Lesson {
    _id;
    title;
    order;
    videoUrl;
    duration;
    content;
    fileUrl;
    fileName;
    note;
    summary;
    quizQuestions;
    hasQuiz;
};
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Lesson.prototype, "title", void 0);
__decorate([
    Prop({ required: true, min: 1 }),
    __metadata("design:type", Number)
], Lesson.prototype, "order", void 0);
__decorate([
    Prop({ type: String, default: '', trim: true }),
    __metadata("design:type", String)
], Lesson.prototype, "videoUrl", void 0);
__decorate([
    Prop({ required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], Lesson.prototype, "duration", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Lesson.prototype, "content", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Lesson.prototype, "fileUrl", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Lesson.prototype, "fileName", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Lesson.prototype, "note", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Lesson.prototype, "summary", void 0);
__decorate([
    Prop({ type: [QuizQuestionSchema], default: [] }),
    __metadata("design:type", Array)
], Lesson.prototype, "quizQuestions", void 0);
__decorate([
    Prop({ default: false }),
    __metadata("design:type", Boolean)
], Lesson.prototype, "hasQuiz", void 0);
Lesson = __decorate([
    Schema({ _id: true })
], Lesson);
export { Lesson };
export const LessonSchema = SchemaFactory.createForClass(Lesson);
let Chapter = class Chapter {
    _id;
    title;
    order;
    lessons;
};
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Chapter.prototype, "title", void 0);
__decorate([
    Prop({ required: true, min: 1 }),
    __metadata("design:type", Number)
], Chapter.prototype, "order", void 0);
__decorate([
    Prop({ type: [LessonSchema], default: [] }),
    __metadata("design:type", Array)
], Chapter.prototype, "lessons", void 0);
Chapter = __decorate([
    Schema({ _id: true })
], Chapter);
export { Chapter };
export const ChapterSchema = SchemaFactory.createForClass(Chapter);
let Course = class Course {
    title;
    description;
    type;
    level;
    targetAudience;
    learningOutcomes;
    requirements;
    price;
    discountPrice;
    status;
    instructorId;
    categoryId;
    avgRating;
    totalChapters;
    totalLessons;
    totalDuration;
    thumbnail;
    rejectReason;
    chapters;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Course.prototype, "title", void 0);
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Course.prototype, "description", void 0);
__decorate([
    Prop({ type: String, enum: Object.values(CourseType), required: true }),
    __metadata("design:type", String)
], Course.prototype, "type", void 0);
__decorate([
    Prop({ type: String, enum: COURSE_LEVELS, required: true }),
    __metadata("design:type", String)
], Course.prototype, "level", void 0);
__decorate([
    Prop({ type: String, default: '', trim: true }),
    __metadata("design:type", String)
], Course.prototype, "targetAudience", void 0);
__decorate([
    Prop({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Course.prototype, "learningOutcomes", void 0);
__decorate([
    Prop({ type: String, default: '', trim: true }),
    __metadata("design:type", String)
], Course.prototype, "requirements", void 0);
__decorate([
    Prop({ required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], Course.prototype, "price", void 0);
__decorate([
    Prop({ type: Number, min: 0, default: null }),
    __metadata("design:type", Object)
], Course.prototype, "discountPrice", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(CourseStatus),
        default: CourseStatus.DRAFT,
        index: true,
    }),
    __metadata("design:type", String)
], Course.prototype, "status", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Course.prototype, "instructorId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: Category.name,
        default: null,
        index: true,
    }),
    __metadata("design:type", Object)
], Course.prototype, "categoryId", void 0);
__decorate([
    Prop({ required: true, min: 0, max: 5, default: 0 }),
    __metadata("design:type", Number)
], Course.prototype, "avgRating", void 0);
__decorate([
    Prop({ required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], Course.prototype, "totalChapters", void 0);
__decorate([
    Prop({ required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], Course.prototype, "totalLessons", void 0);
__decorate([
    Prop({ required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], Course.prototype, "totalDuration", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Course.prototype, "thumbnail", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Course.prototype, "rejectReason", void 0);
__decorate([
    Prop({ type: [ChapterSchema], default: [] }),
    __metadata("design:type", Array)
], Course.prototype, "chapters", void 0);
Course = __decorate([
    Schema({
        timestamps: true,
        collection: 'courses',
    })
], Course);
export { Course };
export const CourseSchema = SchemaFactory.createForClass(Course);
CourseSchema.index({ status: 1, createdAt: -1 });
CourseSchema.index({ status: 1, avgRating: -1, createdAt: -1 });
//# sourceMappingURL=course.schema.js.map