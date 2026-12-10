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
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards, } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiResponse, ApiTags, ApiUnauthorizedResponse, } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser, } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CreateManageUserDto, ManageUserIdParamsDto, ManageUserQueryDto, UpdateManageUserRoleDto, UpdateManageUserStatusDto, } from './dto/manage-user.dto.js';
import { UsersService } from './users.service.js';
let ManageUsersController = class ManageUsersController {
    usersService;
    constructor(usersService) {
        this.usersService = usersService;
    }
    listUsers(query) {
        return this.usersService.listManageUsers(query);
    }
    createUser(dto) {
        return this.usersService.createManageUser(dto);
    }
    updateRole(params, dto, currentUser) {
        return this.usersService.updateManageUserRole(currentUser.userId, params.id, dto.role);
    }
    updateStatus(params, dto, currentUser) {
        return this.usersService.updateManageUserStatus(currentUser.userId, params.id, dto.status);
    }
};
__decorate([
    Get(),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Danh sách người dùng toàn hệ thống (Chỉ ADMIN)' }),
    ApiResponse({ status: 200, description: 'Danh sách người dùng kèm thống kê' }),
    ApiUnauthorizedResponse({ description: 'Chưa đăng nhập' }),
    ApiForbiddenResponse({ description: 'Chỉ ADMIN có quyền truy cập' }),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageUserQueryDto]),
    __metadata("design:returntype", void 0)
], ManageUsersController.prototype, "listUsers", null);
__decorate([
    Post(),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
        summary: 'Tạo tài khoản mới trực tiếp ở trạng thái ACTIVE (Chỉ ADMIN)',
    }),
    ApiResponse({ status: 201, description: 'Đã tạo tài khoản mới thành công' }),
    ApiBadRequestResponse({ description: 'Dữ liệu đầu vào không hợp lệ' }),
    ApiConflictResponse({ description: 'Email đã tồn tại' }),
    ApiForbiddenResponse({ description: 'Chỉ ADMIN có quyền tạo tài khoản' }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateManageUserDto]),
    __metadata("design:returntype", void 0)
], ManageUsersController.prototype, "createUser", null);
__decorate([
    Patch(':id/role'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Phân quyền vai trò cho người dùng (Chỉ ADMIN)' }),
    ApiResponse({ status: 200, description: 'Đã cập nhật vai trò người dùng' }),
    ApiBadRequestResponse({ description: 'Không thể tự hạ quyền chính mình' }),
    ApiNotFoundResponse({ description: 'Không tìm thấy tài khoản' }),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageUserIdParamsDto,
        UpdateManageUserRoleDto, Object]),
    __metadata("design:returntype", void 0)
], ManageUsersController.prototype, "updateRole", null);
__decorate([
    Patch(':id/status'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Khóa hoặc mở khóa tài khoản người dùng (ACTIVE / LOCKED - Chỉ ADMIN)',
    }),
    ApiResponse({ status: 200, description: 'Đã cập nhật trạng thái tài khoản' }),
    ApiBadRequestResponse({ description: 'Không thể tự khóa tài khoản của chính mình' }),
    ApiNotFoundResponse({ description: 'Không tìm thấy tài khoản' }),
    __param(0, Param()),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageUserIdParamsDto,
        UpdateManageUserStatusDto, Object]),
    __metadata("design:returntype", void 0)
], ManageUsersController.prototype, "updateStatus", null);
ManageUsersController = __decorate([
    ApiTags('User Management (Admin)'),
    ApiBearerAuth('bearer'),
    UseGuards(RolesGuard),
    Roles(Role.ADMIN),
    Controller('manage/users'),
    __metadata("design:paramtypes", [UsersService])
], ManageUsersController);
export { ManageUsersController };
//# sourceMappingURL=manage-users.controller.js.map