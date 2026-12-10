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
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CertificatesService } from './certificates.service.js';
import { CertificateResponseDto, CertificateVerifyResponseDto, } from './dto/certificate-response.dto.js';
let CertificatesController = class CertificatesController {
    certificatesService;
    constructor(certificatesService) {
        this.certificatesService = certificatesService;
    }
    getMyCertificates(user) {
        return this.certificatesService.getMyCertificates(user.userId);
    }
    verifyCertificate(code) {
        return this.certificatesService.verifyByCode(code);
    }
};
__decorate([
    Get('my'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT),
    ApiOperation({ summary: 'Danh sách chứng chỉ đã được cấp của học viên' }),
    ApiResponse({ status: 200, type: [CertificateResponseDto] }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "getMyCertificates", null);
__decorate([
    Public(),
    Get('verify/:code'),
    ApiOperation({
        summary: 'Tra cứu và xác thực tính hợp lệ của chứng chỉ công khai',
    }),
    ApiParam({
        name: 'code',
        example: 'NC-2026-8F4K9X2M',
        description: 'Mã số chứng chỉ',
    }),
    ApiResponse({ status: 200, type: CertificateVerifyResponseDto }),
    ApiResponse({ status: 404, description: 'Không tìm thấy chứng chỉ' }),
    __param(0, Param('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "verifyCertificate", null);
CertificatesController = __decorate([
    ApiTags('Certificates'),
    Controller('certificates'),
    __metadata("design:paramtypes", [CertificatesService])
], CertificatesController);
export { CertificatesController };
//# sourceMappingURL=certificates.controller.js.map