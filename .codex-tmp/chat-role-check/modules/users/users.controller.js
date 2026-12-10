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
import { Body, Controller, Get, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiOperation, ApiResponse, ApiTags, ApiUnauthorizedResponse, } from '@nestjs/swagger';
import { CurrentUser, } from '../../common/decorators/current-user.decorator.js';
import { ChangePasswordDto, UpdateProfileDto, } from './dto/user-profile.dto.js';
import { UsersService } from './users.service.js';
let UsersController = class UsersController {
    usersService;
    constructor(usersService) {
        this.usersService = usersService;
    }
    getProfile(currentUser) {
        return this.usersService.getProfile(currentUser.userId);
    }
    updateProfile(currentUser, dto) {
        return this.usersService.updateProfile(currentUser.userId, dto);
    }
    changePassword(currentUser, dto) {
        return this.usersService.changePassword(currentUser.userId, dto);
    }
};
__decorate([
    Get('profile'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Lấy thông tin hồ sơ cá nhân của tài khoản đang đăng nhập' }),
    ApiResponse({ status: 200, description: 'Thông tin hồ sơ người dùng' }),
    ApiUnauthorizedResponse({ description: 'Chưa đăng nhập hoặc token không hợp lệ' }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "getProfile", null);
__decorate([
    Patch('profile'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Cập nhật hồ sơ cá nhân (Họ tên, ngày sinh, nghề nghiệp, lĩnh vực quan tâm, ảnh đại diện)',
    }),
    ApiResponse({ status: 200, description: 'Cập nhật hồ sơ thành công' }),
    ApiBadRequestResponse({ description: 'Dữ liệu đầu vào không hợp lệ' }),
    ApiUnauthorizedResponse({ description: 'Chưa đăng nhập' }),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, UpdateProfileDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "updateProfile", null);
__decorate([
    Patch('profile/password'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Đổi mật khẩu tài khoản đang đăng nhập' }),
    ApiResponse({ status: 200, description: 'Đổi mật khẩu thành công' }),
    ApiBadRequestResponse({
        description: 'Mật khẩu hiện tại không đúng hoặc mật khẩu mới không hợp lệ',
    }),
    ApiUnauthorizedResponse({ description: 'Chưa đăng nhập' }),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ChangePasswordDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "changePassword", null);
UsersController = __decorate([
    ApiTags('User Profile'),
    ApiBearerAuth('bearer'),
    Controller('users'),
    __metadata("design:paramtypes", [UsersService])
], UsersController);
export { UsersController };
//# sourceMappingURL=users.controller.js.map