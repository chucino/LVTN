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
import { EnrollmentStatus } from '../../../common/constants/learning.enum.js';
let Enrollment = class Enrollment {
    studentId;
    courseId;
    enrolledAt;
    progressPercent;
    status;
    completedAt;
    lastLessonId;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Enrollment.prototype, "studentId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Course',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Enrollment.prototype, "courseId", void 0);
__decorate([
    Prop({ type: Date, required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], Enrollment.prototype, "enrolledAt", void 0);
__decorate([
    Prop({ required: true, min: 0, max: 100, default: 0 }),
    __metadata("design:type", Number)
], Enrollment.prototype, "progressPercent", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(EnrollmentStatus),
        default: EnrollmentStatus.LEARNING,
        index: true,
    }),
    __metadata("design:type", String)
], Enrollment.prototype, "status", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], Enrollment.prototype, "completedAt", void 0);
__decorate([
    Prop({ type: MongooseSchema.Types.ObjectId, default: null }),
    __metadata("design:type", Object)
], Enrollment.prototype, "lastLessonId", void 0);
Enrollment = __decorate([
    Schema({
        timestamps: true,
        collection: 'enrollments',
    })
], Enrollment);
export { Enrollment };
export const EnrollmentSchema = SchemaFactory.createForClass(Enrollment);
EnrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });
//# sourceMappingURL=enrollment.schema.js.map