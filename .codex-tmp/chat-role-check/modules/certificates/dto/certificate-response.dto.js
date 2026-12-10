var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty } from '@nestjs/swagger';
import { CertificateStatus } from '../../../common/constants/learning.enum.js';
export class CertificateResponseDto {
    id;
    certificateCode;
    courseId;
    courseTitle;
    instructorName;
    studentName;
    issuedAt;
    qrCode;
    fileUrl;
    status;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe901' }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "id", void 0);
__decorate([
    ApiProperty({ example: 'NC-2026-8F4K9X2M' }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "certificateCode", void 0);
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe125' }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "courseId", void 0);
__decorate([
    ApiProperty({ example: 'HTML và CSS cơ bản' }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "courseTitle", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Minh An' }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "instructorName", void 0);
__decorate([
    ApiProperty({ example: 'Trần Văn Học Viên' }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "studentName", void 0);
__decorate([
    ApiProperty({ example: '2026-11-02T08:30:00.000Z' }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "issuedAt", void 0);
__decorate([
    ApiProperty({ example: '/certificates/verify/NC-2026-8F4K9X2M' }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "qrCode", void 0);
__decorate([
    ApiProperty({ example: null, nullable: true }),
    __metadata("design:type", Object)
], CertificateResponseDto.prototype, "fileUrl", void 0);
__decorate([
    ApiProperty({ enum: CertificateStatus, example: CertificateStatus.VALID }),
    __metadata("design:type", String)
], CertificateResponseDto.prototype, "status", void 0);
export class CertificateVerifyResponseDto {
    certificateCode;
    status;
    isValid;
    issuedAt;
    studentName;
    courseTitle;
    instructorName;
}
__decorate([
    ApiProperty({ example: 'NC-2026-8F4K9X2M' }),
    __metadata("design:type", String)
], CertificateVerifyResponseDto.prototype, "certificateCode", void 0);
__decorate([
    ApiProperty({ enum: CertificateStatus, example: CertificateStatus.VALID }),
    __metadata("design:type", String)
], CertificateVerifyResponseDto.prototype, "status", void 0);
__decorate([
    ApiProperty({ example: true }),
    __metadata("design:type", Boolean)
], CertificateVerifyResponseDto.prototype, "isValid", void 0);
__decorate([
    ApiProperty({ example: '2026-11-02T08:30:00.000Z' }),
    __metadata("design:type", String)
], CertificateVerifyResponseDto.prototype, "issuedAt", void 0);
__decorate([
    ApiProperty({ example: 'Trần Văn Học Viên' }),
    __metadata("design:type", String)
], CertificateVerifyResponseDto.prototype, "studentName", void 0);
__decorate([
    ApiProperty({ example: 'HTML và CSS cơ bản' }),
    __metadata("design:type", String)
], CertificateVerifyResponseDto.prototype, "courseTitle", void 0);
__decorate([
    ApiProperty({ example: 'Nguyễn Minh An' }),
    __metadata("design:type", String)
], CertificateVerifyResponseDto.prototype, "instructorName", void 0);
//# sourceMappingURL=certificate-response.dto.js.map