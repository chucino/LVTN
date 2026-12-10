var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
export const IMAGE_UPLOAD_FOLDERS = ['courses', 'avatars'];
export class UploadImageQueryDto {
    folder = 'courses';
}
__decorate([
    ApiPropertyOptional({
        enum: IMAGE_UPLOAD_FOLDERS,
        default: 'courses',
        description: 'Thư mục con trong public/images/',
    }),
    IsOptional(),
    IsIn(IMAGE_UPLOAD_FOLDERS),
    __metadata("design:type", String)
], UploadImageQueryDto.prototype, "folder", void 0);
export class UploadResponseDto {
    url;
    filename;
    size;
    mimeType;
}
__decorate([
    ApiProperty({
        example: '/public/images/courses/1730300000000-550e8400-e29b-41d4-a716-446655440000.webp',
        description: 'Đường dẫn tĩnh tới file đã lưu trên server',
    }),
    __metadata("design:type", String)
], UploadResponseDto.prototype, "url", void 0);
__decorate([
    ApiProperty({
        example: '1730300000000-550e8400-e29b-41d4-a716-446655440000.webp',
    }),
    __metadata("design:type", String)
], UploadResponseDto.prototype, "filename", void 0);
__decorate([
    ApiProperty({ example: 184320, description: 'Kích thước file (bytes)' }),
    __metadata("design:type", Number)
], UploadResponseDto.prototype, "size", void 0);
__decorate([
    ApiProperty({ example: 'image/webp' }),
    __metadata("design:type", String)
], UploadResponseDto.prototype, "mimeType", void 0);
export class UploadDocumentResponseDto extends UploadResponseDto {
    originalName;
    extractedText;
}
__decorate([
    ApiProperty({
        example: 'tai-lieu-bai-1.docx',
        description: 'Tên file gốc do giảng viên tải lên',
    }),
    __metadata("design:type", String)
], UploadDocumentResponseDto.prototype, "originalName", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'Nội dung trích xuất từ tài liệu...',
        nullable: true,
        description: 'Văn bản trích xuất tự động từ file TXT, MD hoặc DOCX (null nếu là PDF)',
    }),
    __metadata("design:type", Object)
], UploadDocumentResponseDto.prototype, "extractedText", void 0);
//# sourceMappingURL=upload-response.dto.js.map