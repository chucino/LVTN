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
let QuizAttempt = class QuizAttempt {
    studentId;
    questionId;
    selectedOption;
    isCorrect;
    attemptedAt;
};
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], QuizAttempt.prototype, "studentId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], QuizAttempt.prototype, "questionId", void 0);
__decorate([
    Prop({ required: true, min: 0 }),
    __metadata("design:type", Number)
], QuizAttempt.prototype, "selectedOption", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", Boolean)
], QuizAttempt.prototype, "isCorrect", void 0);
__decorate([
    Prop({ type: Date, required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], QuizAttempt.prototype, "attemptedAt", void 0);
QuizAttempt = __decorate([
    Schema({
        timestamps: false,
        collection: 'quiz_attempts',
    })
], QuizAttempt);
export { QuizAttempt };
export const QuizAttemptSchema = SchemaFactory.createForClass(QuizAttempt);
QuizAttemptSchema.index({ studentId: 1, questionId: 1, attemptedAt: -1 });
//# sourceMappingURL=quiz-attempt.schema.js.map