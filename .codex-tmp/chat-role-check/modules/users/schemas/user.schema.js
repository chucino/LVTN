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
import { Schema as MongooseSchema } from 'mongoose';
import { Role } from '../../../common/constants/roles.enum.js';
import { UserStatus } from '../../../common/constants/user-status.enum.js';
let User = class User {
    fullName;
    email;
    passwordHash;
    dateOfBirth;
    occupation;
    role;
    avatar;
    status;
    interestedCategories;
    violationCount;
    commentBannedUntil;
    violationHistory;
};
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], User.prototype, "fullName", void 0);
__decorate([
    Prop({ required: true, unique: true, lowercase: true, trim: true, index: true }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    Prop({ required: true, select: false }),
    __metadata("design:type", String)
], User.prototype, "passwordHash", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Date)
], User.prototype, "dateOfBirth", void 0);
__decorate([
    Prop({ trim: true, default: null }),
    __metadata("design:type", String)
], User.prototype, "occupation", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(Role),
        default: Role.STUDENT,
    }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", String)
], User.prototype, "avatar", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(UserStatus),
        default: UserStatus.PENDING,
        index: true,
    }),
    __metadata("design:type", String)
], User.prototype, "status", void 0);
__decorate([
    Prop({
        type: [{ type: MongooseSchema.Types.Mixed }],
        default: [],
    }),
    __metadata("design:type", Array)
], User.prototype, "interestedCategories", void 0);
__decorate([
    Prop({ type: Number, default: 0, min: 0 }),
    __metadata("design:type", Number)
], User.prototype, "violationCount", void 0);
__decorate([
    Prop({ type: Date, default: null }),
    __metadata("design:type", Object)
], User.prototype, "commentBannedUntil", void 0);
__decorate([
    Prop({
        type: [
            {
                _id: false,
                reportId: { type: MongooseSchema.Types.ObjectId },
                commentId: { type: MongooseSchema.Types.ObjectId },
                courseId: { type: MongooseSchema.Types.ObjectId },
                reason: { type: String },
                actionTaken: { type: String },
                penaltySummary: { type: String },
                resolvedBy: { type: MongooseSchema.Types.ObjectId },
                resolvedAt: { type: Date },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], User.prototype, "violationHistory", void 0);
User = __decorate([
    Schema({
        timestamps: true,
        toJSON: {
            transform: (_, ret) => {
                delete ret.passwordHash;
                return ret;
            },
        },
    })
], User);
export { User };
export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.virtual('isActive').get(function () {
    return this.status === UserStatus.ACTIVE;
});
//# sourceMappingURL=user.schema.js.map