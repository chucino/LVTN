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
export var NotificationType;
(function (NotificationType) {
    NotificationType["MODERATION_REMINDER"] = "MODERATION_REMINDER";
    NotificationType["MODERATION_WARNING"] = "MODERATION_WARNING";
    NotificationType["MODERATION_RESTORED"] = "MODERATION_RESTORED";
    NotificationType["REPORT_RESULT"] = "REPORT_RESULT";
})(NotificationType || (NotificationType = {}));
let Notification = class Notification {
    recipientId;
    type;
    title;
    message;
    courseId;
    lessonId;
    isRead;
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
], Notification.prototype, "recipientId", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(NotificationType),
        required: true,
    }),
    __metadata("design:type", String)
], Notification.prototype, "type", void 0);
__decorate([
    Prop({ type: String, required: true, trim: true }),
    __metadata("design:type", String)
], Notification.prototype, "title", void 0);
__decorate([
    Prop({ type: String, required: true, trim: true }),
    __metadata("design:type", String)
], Notification.prototype, "message", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Course',
        default: null,
    }),
    __metadata("design:type", Object)
], Notification.prototype, "courseId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        default: null,
    }),
    __metadata("design:type", Object)
], Notification.prototype, "lessonId", void 0);
__decorate([
    Prop({ type: Boolean, default: false, index: true }),
    __metadata("design:type", Boolean)
], Notification.prototype, "isRead", void 0);
Notification = __decorate([
    Schema({
        timestamps: true,
        collection: 'notifications',
    })
], Notification);
export { Notification };
export const NotificationSchema = SchemaFactory.createForClass(Notification);
NotificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });
//# sourceMappingURL=notification.schema.js.map