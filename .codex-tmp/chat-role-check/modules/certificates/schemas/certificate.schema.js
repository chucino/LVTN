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
import { CertificateStatus } from '../../../common/constants/learning.enum.js';
let Certificate = class Certificate {
    certificateCode;
    studentId;
    courseId;
    issuedAt;
    qrCode;
    fileUrl;
    status;
    createdAt;
    updatedAt;
};
__decorate([
    Prop({ required: true, unique: true, trim: true, uppercase: true, index: true }),
    __metadata("design:type", String)
], Certificate.prototype, "certificateCode", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Certificate.prototype, "studentId", void 0);
__decorate([
    Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Course',
        required: true,
        index: true,
    }),
    __metadata("design:type", Types.ObjectId)
], Certificate.prototype, "courseId", void 0);
__decorate([
    Prop({ type: Date, required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], Certificate.prototype, "issuedAt", void 0);
__decorate([
    Prop({ required: true, trim: true }),
    __metadata("design:type", String)
], Certificate.prototype, "qrCode", void 0);
__decorate([
    Prop({ type: String, default: null }),
    __metadata("design:type", Object)
], Certificate.prototype, "fileUrl", void 0);
__decorate([
    Prop({
        type: String,
        enum: Object.values(CertificateStatus),
        default: CertificateStatus.VALID,
        index: true,
    }),
    __metadata("design:type", String)
], Certificate.prototype, "status", void 0);
Certificate = __decorate([
    Schema({
        timestamps: true,
        collection: 'certificates',
    })
], Certificate);
export { Certificate };
export const CertificateSchema = SchemaFactory.createForClass(Certificate);
CertificateSchema.index({ studentId: 1, courseId: 1 }, { unique: true });
//# sourceMappingURL=certificate.schema.js.map