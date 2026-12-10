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
export var ReportTargetType;
(function (ReportTargetType) {
    ReportTargetType["QUESTION"] = "QUESTION";
    ReportTargetType["ANSWER"] = "ANSWER";
    ReportTargetType["REVIEW"] = "REVIEW";
})(ReportTargetType || (ReportTargetType = {}));
export var ReportStatus;
(function (ReportStatus) {
    ReportStatus["PENDING"] = "PENDING";
    ReportStatus["ESCALATED"] = "ESCALATED";
    ReportStatus["RESOLVED"] = "RESOLVED";
    ReportStatus["DISMISSED"] = "DISMISSED";
})(ReportStatus || (ReportStatus = {}));
export var ReportActionType;
(function (ReportActionType) {
    ReportActionType["DISMISS"] = "DISMISS";
    ReportActionType["DELETE_AND_REMIND"] = "DELETE_AND_REMIND";
    ReportActionType["ESCALATE"] = "ESCALATE";
    ReportActionType["APPLY_PENALTY"] = "APPLY_PENALTY";
})(ReportActionType || (ReportActionType = {}));
let Report = class Report {
    reporterId;
    targetType;
    targetId;
    targetAuthorId;
    courseId;
    lessonId;
    reason;
    status;
    escalatedToAdmin;
    resolvedBy;
    resolvedAt;
    actionTaken;
    moderationNote;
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
], Report.prototype, "reporterId", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(ReportTargetType),
        required: true,
        index: true,
    }),
    __metadata("design:type", String)
], Report.prototype, "targetType", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Report.prototype, "targetId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Report.prototype, "targetAuthorId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Course',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Report.prototype, "courseId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        default: null,
        index: true,
    }),
    __metadata("design:type", Object)
], Report.prototype, "lessonId", void 0);
__decorate([
    Prop({ type: String, required: true, trim: true, maxlength: 500 }),
    __metadata("design:type", String)
], Report.prototype, "reason", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(ReportStatus),
        default: ReportStatus.PENDING,
        index: true,
    }),
    __metadata("design:type", String)
], Report.prototype, "status", void 0);
__decorate([
    Prop({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Report.prototype, "escalatedToAdmin", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        default: null,
    }),
    __metadata("design:type", Object)
], Report.prototype, "resolvedBy", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], Report.prototype, "resolvedAt", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(ReportActionType),
        default: null,
    }),
    __metadata("design:type", Object)
], Report.prototype, "actionTaken", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Report.prototype, "moderationNote", void 0);
Report = __decorate([
    Schema({
        timestamps: true,
        collection: 'reports',
    })
], Report);
export { Report };
export const ReportSchema = SchemaFactory.createForClass(Report);
ReportSchema.index({ courseId: 1, status: 1, createdAt: -1 });
ReportSchema.index({ status: 1, escalatedToAdmin: 1, createdAt: -1 });
//# sourceMappingURL=report.schema.js.map