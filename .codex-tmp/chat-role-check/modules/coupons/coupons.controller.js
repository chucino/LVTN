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
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser, } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CouponsService } from './coupons.service.js';
import { CampaignStatusDto, CouponCodeStatusDto, CouponPageQueryDto, CreateCampaignDto, CreateCouponCodeDto, GenerateCouponCodesDto, UpdateCampaignDto, } from './dto/coupon.dto.js';
let CouponsController = class CouponsController {
    coupons;
    constructor(coupons) {
        this.coupons = coupons;
    }
    list(query) {
        return this.coupons.listCampaigns(query);
    }
    create(dto, user) {
        return this.coupons.createCampaign(dto, user.userId);
    }
    codeStatus(id, dto, user) {
        return this.coupons.setCodeStatus(id, dto.status, user.userId);
    }
    detail(id) {
        return this.coupons.detail(id);
    }
    deleteCode(id, user) {
        return this.coupons.deleteCode(id, user.userId);
    }
    restoreCode(id, user) {
        return this.coupons.restoreCode(id, user.userId);
    }
    deleteCampaign(id, user) {
        return this.coupons.deleteCampaign(id, user.userId);
    }
    restoreCampaign(id, user) {
        return this.coupons.restoreCampaign(id, user.userId);
    }
    update(id, dto, user) {
        return this.coupons.updateCampaign(id, dto, user.userId);
    }
    status(id, dto, user) {
        return this.coupons.setCampaignStatus(id, dto.status, user.userId);
    }
    codes(id, query) {
        return this.coupons.listCodes(id, query);
    }
    createCode(id, dto, user) {
        return this.coupons.createCode(id, dto, user.userId);
    }
    generate(id, dto, user) {
        return this.coupons.generateCodes(id, dto, user.userId);
    }
    history(id, query) {
        return this.coupons.history(id, query);
    }
};
__decorate([
    Get(),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CouponPageQueryDto]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "list", null);
__decorate([
    Post(),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateCampaignDto, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "create", null);
__decorate([
    Patch('codes/:id/status'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CouponCodeStatusDto, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "codeStatus", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "detail", null);
__decorate([
    Delete('codes/:id'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "deleteCode", null);
__decorate([
    Post('codes/:id/restore'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "restoreCode", null);
__decorate([
    Delete(':id'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "deleteCampaign", null);
__decorate([
    Post(':id/restore'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "restoreCampaign", null);
__decorate([
    Patch(':id'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateCampaignDto, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "update", null);
__decorate([
    Patch(':id/status'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CampaignStatusDto, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "status", null);
__decorate([
    Get(':id/codes'),
    __param(0, Param('id')),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CouponPageQueryDto]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "codes", null);
__decorate([
    Post(':id/codes'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateCouponCodeDto, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "createCode", null);
__decorate([
    Post(':id/codes/generate'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, GenerateCouponCodesDto, Object]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "generate", null);
__decorate([
    Get(':id/history'),
    __param(0, Param('id')),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CouponPageQueryDto]),
    __metadata("design:returntype", void 0)
], CouponsController.prototype, "history", null);
CouponsController = __decorate([
    ApiTags('Coupons'),
    ApiBearerAuth(),
    Controller('manage/coupons'),
    UseGuards(RolesGuard),
    Roles(Role.ADMIN),
    __metadata("design:paramtypes", [CouponsService])
], CouponsController);
export { CouponsController };
//# sourceMappingURL=coupons.controller.js.map