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
import { LessonStatus } from '../../../common/constants/learning.enum.js';
let LessonProgress = class LessonProgress {
    enrollmentId;
    lessonId;
    status;
    lastPositionSec;
    watchedSeconds;
    watchedFully;
    quizPassed;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Enrollment',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], LessonProgress.prototype, "enrollmentId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], LessonProgress.prototype, "lessonId", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(LessonStatus),
        default: LessonStatus.LOCKED,
        index: true,
    }),
    __metadata("design:type", String)
], LessonProgress.prototype, "status", void 0);
__decorate([
    Prop({ required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], LessonProgress.prototype, "lastPositionSec", void 0);
__decorate([
    Prop({ required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], LessonProgress.prototype, "watchedSeconds", void 0);
__decorate([
    Prop({ required: true, default: false }),
    __metadata("design:type", Boolean)
], LessonProgress.prototype, "watchedFully", void 0);
__decorate([
    Prop({ required: true, default: false }),
    __metadata("design:type", Boolean)
], LessonProgress.prototype, "quizPassed", void 0);
LessonProgress = __decorate([
    Schema({
        timestamps: true,
        collection: 'lesson_progresses',
    })
], LessonProgress);
export { LessonProgress };
export const LessonProgressSchema = SchemaFactory.createForClass(LessonProgress);
LessonProgressSchema.index({ enrollmentId: 1, lessonId: 1 }, { unique: true });
//# sourceMappingURL=lesson-progress.schema.js.map