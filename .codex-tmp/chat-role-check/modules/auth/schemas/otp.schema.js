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
export var OtpPurpose;
(function (OtpPurpose) {
    OtpPurpose["REGISTER"] = "REGISTER";
    OtpPurpose["RESET_PASSWORD"] = "RESET_PASSWORD";
})(OtpPurpose || (OtpPurpose = {}));
let Otp = class Otp {
    email;
    codeHash;
    purpose;
    expiresAt;
    failedAttempts;
    lastSentAt;
    isUsed;
};
__decorate([
    Prop({ required: true, lowercase: true, trim: true, index: true }),
    __metadata("design:type", String)
], Otp.prototype, "email", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", String)
], Otp.prototype, "codeHash", void 0);
__decorate([
    Prop({ required: true, type: String, enum: Object.values(OtpPurpose) }),
    __metadata("design:type", String)
], Otp.prototype, "purpose", void 0);
__decorate([
    Prop({ required: true }),
    __metadata("design:type", Date)
], Otp.prototype, "expiresAt", void 0);
__decorate([
    Prop({ default: 0 }),
    __metadata("design:type", Number)
], Otp.prototype, "failedAttempts", void 0);
__decorate([
    Prop({ default: Date.now }),
    __metadata("design:type", Date)
], Otp.prototype, "lastSentAt", void 0);
__decorate([
    Prop({ default: false }),
    __metadata("design:type", Boolean)
], Otp.prototype, "isUsed", void 0);
Otp = __decorate([
    Schema({ timestamps: true })
], Otp);
export { Otp };
export const OtpSchema = SchemaFactory.createForClass(Otp);
OtpSchema.index({ email: 1, purpose: 1 });
//# sourceMappingURL=otp.schema.js.map