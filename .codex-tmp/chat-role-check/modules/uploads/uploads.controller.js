var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, ForbiddenException, Post, Query, UploadedFile, UseGuards, UseInterceptors, } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiConsumes, ApiExtraModels, ApiForbiddenResponse, ApiOperation, ApiResponse, ApiTags, ApiUnauthorizedResponse, getSchemaPath, } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser, } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { UploadDocumentResponseDto, UploadImageQueryDto, UploadResponseDto, } from './dto/upload-response.dto.js';
import { createDocumentMulterOptions, createImageMulterOptions, createVideoMulterOptions, UploadsService, } from './uploads.service.js';
let UploadsController = class UploadsController {
    uploadsService;
    constructor(uploadsService) {
        this.uploadsService = uploadsService;
    }
    async uploadImage(file, query, actor) {
        const folder = query.folder ?? 'courses';
        if (folder !== 'avatars' &&
            actor.role !== Role.INSTRUCTOR &&
            actor.role !== Role.ADMIN) {
            if (file?.path) {
                await this.uploadsService.discardTempFile(file.path);
            }
            throw new ForbiddenException('Chỉ giảng viên hoặc quản trị viên mới có quyền tải ảnh khóa học');
        }
        return this.uploadsService.finalizeUploadedImage(file, folder);
    }
    uploadVideo(file) {
        return this.uploadsService.finalizeUploadedVideo(file);
    }
    uploadDocument(file) {
        return this.uploadsService.finalizeUploadedDocument(file);
    }
};
__decorate([
    Post('images'),
    UseInterceptors(FileInterceptor('file', createImageMulterOptions())),
    ApiConsumes('multipart/form-data'),
    ApiOperation({
        summary: 'Tải ảnh lên server (lưu vào public/images/courses hoặc avatars)',
    }),
    ApiBody({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'File ảnh JPG, PNG hoặc WEBP (tối đa 5MB)',
                },
            },
        },
    }),
    ApiResponse({
        status: 201,
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                statusCode: { type: 'number', example: 201 },
                data: { $ref: getSchemaPath(UploadResponseDto) },
                timestamp: { type: 'string', format: 'date-time' },
            },
        },
    }),
    ApiBadRequestResponse({
        description: 'File không hợp lệ hoặc vượt quá giới hạn 5MB',
    }),
    ApiUnauthorizedResponse({ description: 'Chưa đăng nhập' }),
    ApiForbiddenResponse({ description: 'Không có quyền tải ảnh' }),
    __param(0, UploadedFile()),
    __param(1, Query()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, UploadImageQueryDto, Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "uploadImage", null);
__decorate([
    Post('videos'),
    UseGuards(RolesGuard),
    Roles(Role.INSTRUCTOR, Role.ADMIN),
    UseInterceptors(FileInterceptor('file', createVideoMulterOptions())),
    ApiConsumes('multipart/form-data'),
    ApiOperation({
        summary: 'Tải video bài giảng lên server (lưu vào public/videos)',
    }),
    ApiBody({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'File video MP4 hoặc WEBM (tối đa 1GB)',
                },
            },
        },
    }),
    ApiResponse({
        status: 201,
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                statusCode: { type: 'number', example: 201 },
                data: { $ref: getSchemaPath(UploadResponseDto) },
                timestamp: { type: 'string', format: 'date-time' },
            },
        },
    }),
    ApiBadRequestResponse({
        description: 'File video không hợp lệ hoặc vượt quá giới hạn 1GB',
    }),
    ApiUnauthorizedResponse({ description: 'Chưa đăng nhập' }),
    ApiForbiddenResponse({ description: 'Không có quyền tải video' }),
    __param(0, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "uploadVideo", null);
__decorate([
    Post('files'),
    UseGuards(RolesGuard),
    Roles(Role.INSTRUCTOR, Role.ADMIN),
    UseInterceptors(FileInterceptor('file', createDocumentMulterOptions())),
    ApiConsumes('multipart/form-data'),
    ApiOperation({
        summary: 'Tải file tài liệu bài giảng (.pdf, .docx, .txt, .md) lên server (lưu vào public/files) kèm trích xuất văn bản',
    }),
    ApiBody({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'File tài liệu PDF, DOCX, TXT hoặc MD (tối đa 25MB)',
                },
            },
        },
    }),
    ApiResponse({
        status: 201,
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                statusCode: { type: 'number', example: 201 },
                data: { $ref: getSchemaPath(UploadDocumentResponseDto) },
                timestamp: { type: 'string', format: 'date-time' },
            },
        },
    }),
    ApiBadRequestResponse({
        description: 'File tài liệu không hợp lệ hoặc vượt quá giới hạn 25MB',
    }),
    ApiUnauthorizedResponse({ description: 'Chưa đăng nhập' }),
    ApiForbiddenResponse({ description: 'Không có quyền tải file tài liệu' }),
    __param(0, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadsController.prototype, "uploadDocument", null);
UploadsController = __decorate([
    ApiTags('Uploads'),
    ApiBearerAuth('bearer'),
    ApiExtraModels(UploadResponseDto, UploadDocumentResponseDto),
    Controller('uploads'),
    __metadata("design:paramtypes", [UploadsService])
], UploadsController);
export { UploadsController };
//# sourceMappingURL=uploads.controller.js.map