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
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Req, Res, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import { ResendOtpDto } from './dto/resend-otp.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { AssignRoleDto } from './dto/assign-role.dto.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser, } from '../../common/decorators/current-user.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    resolveClientPort(req) {
        const headerPort = req.headers['x-client-port'];
        const rawHeaderPort = Array.isArray(headerPort) ? headerPort[0] : headerPort;
        if (typeof rawHeaderPort === 'string' && /^\d{2,5}$/.test(rawHeaderPort.trim())) {
            return rawHeaderPort.trim();
        }
        const originOrReferer = req.headers.origin || req.headers.referer;
        if (typeof originOrReferer === 'string') {
            try {
                const parsed = new URL(originOrReferer);
                if (/^\d{2,5}$/.test(parsed.port)) {
                    return parsed.port;
                }
            }
            catch {
            }
        }
        return null;
    }
    getRefreshTokenCookieName(req) {
        const port = this.resolveClientPort(req);
        return port ? `refreshToken_${port}` : 'refreshToken';
    }
    getRefreshTokenFromCookies(req) {
        const cookieName = this.getRefreshTokenCookieName(req);
        return req.cookies?.[cookieName] ?? req.cookies?.refreshToken;
    }
    setRefreshTokenCookie(req, res, refreshToken) {
        const isProduction = process.env.NODE_ENV === 'production';
        const cookieName = this.getRefreshTokenCookieName(req);
        res.cookie(cookieName, refreshToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'lax',
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
    }
    clearRefreshTokenCookie(req, res) {
        const cookieName = this.getRefreshTokenCookieName(req);
        res.clearCookie(cookieName, {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
        });
    }
    async register(registerDto) {
        return this.authService.register(registerDto);
    }
    async verifyRegisterOtp(verifyOtpDto, req, res) {
        const result = await this.authService.verifyRegisterOtp(verifyOtpDto);
        this.setRefreshTokenCookie(req, res, result.refreshToken);
        return {
            message: 'Kích hoạt tài khoản thành công',
            user: result.user,
            accessToken: result.accessToken,
        };
    }
    async resendOtp(resendOtpDto) {
        return this.authService.resendOtp(resendOtpDto);
    }
    async login(loginDto, req, res) {
        const result = await this.authService.login(loginDto);
        this.setRefreshTokenCookie(req, res, result.refreshToken);
        return {
            message: 'Đăng nhập thành công',
            user: result.user,
            accessToken: result.accessToken,
        };
    }
    async refresh(req, res) {
        const rawRefreshToken = this.getRefreshTokenFromCookies(req);
        const result = await this.authService.refresh(rawRefreshToken ?? '');
        this.setRefreshTokenCookie(req, res, result.refreshToken);
        return {
            accessToken: result.accessToken,
        };
    }
    async logout(req, res) {
        const rawRefreshToken = this.getRefreshTokenFromCookies(req);
        await this.authService.logout(rawRefreshToken);
        this.clearRefreshTokenCookie(req, res);
        return {
            message: 'Đăng xuất thành công',
        };
    }
    async forgotPassword(forgotPasswordDto) {
        return this.authService.forgotPassword(forgotPasswordDto);
    }
    async resetPassword(resetPasswordDto) {
        return this.authService.resetPassword(resetPasswordDto);
    }
    async getMe(currentUser) {
        return this.authService.getMe(currentUser.userId);
    }
    async assignRole(targetUserId, assignRoleDto, currentUser) {
        return this.authService.assignRole(currentUser.userId, targetUserId, assignRoleDto.role);
    }
    async testAdminRole(currentUser) {
        return {
            message: 'Chào mừng Admin! Bạn có toàn quyền quản trị hệ thống.',
            user: currentUser,
        };
    }
    async testInstructorRole(currentUser) {
        return {
            message: 'Chào mừng Giảng viên! Bạn có thể quản lý khóa học của mình.',
            user: currentUser,
        };
    }
};
__decorate([
    Public(),
    Throttle({ default: { limit: 20, ttl: 60000 } }),
    Post('register'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({ summary: '1. Đăng ký tài khoản mới (Gửi mã OTP về email)' }),
    ApiResponse({ status: 201, description: 'Đăng ký thành công, mã OTP đã gửi' }),
    ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ hoặc mật khẩu không khớp' }),
    ApiResponse({ status: 409, description: 'Email đã được đăng ký và kích hoạt' }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegisterDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    Public(),
    Throttle({ default: { limit: 20, ttl: 60000 } }),
    Post('verify-register-otp'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: '2. Xác thực OTP đăng ký (Kích hoạt tài khoản và nhận Token)' }),
    ApiResponse({ status: 200, description: 'Xác thực OTP thành công, trả về access token và set cookie refresh token' }),
    ApiResponse({ status: 400, description: 'Mã OTP sai hoặc đã hết hạn' }),
    __param(0, Body()),
    __param(1, Req()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [VerifyOtpDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "verifyRegisterOtp", null);
__decorate([
    Public(),
    Throttle({ default: { limit: 20, ttl: 60000 } }),
    Post('resend-otp'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: '3. Gửi lại mã OTP (Có cooldown 60 giây)' }),
    ApiResponse({ status: 200, description: 'Gửi lại OTP thành công' }),
    ApiResponse({ status: 400, description: 'Chưa hết thời gian chờ cooldown' }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ResendOtpDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resendOtp", null);
__decorate([
    Public(),
    Throttle({ default: { limit: 20, ttl: 60000 } }),
    Post('login'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: '4. Đăng nhập hệ thống' }),
    ApiResponse({ status: 200, description: 'Đăng nhập thành công, trả về accessToken và cookie refreshToken' }),
    ApiResponse({ status: 401, description: 'Email hoặc mật khẩu không chính xác hoặc chưa xác thực email' }),
    __param(0, Body()),
    __param(1, Req()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LoginDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    Public(),
    Post('refresh'),
    HttpCode(HttpStatus.OK),
    ApiCookieAuth(),
    ApiOperation({ summary: '5. Làm mới Access Token (Xoay vòng Refresh Token trong Cookie)' }),
    ApiResponse({ status: 200, description: 'Cấp access token mới thành công' }),
    ApiResponse({ status: 401, description: 'Refresh token không hợp lệ hoặc đã hết hạn' }),
    __param(0, Req()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    Public(),
    Post('logout'),
    HttpCode(HttpStatus.OK),
    ApiCookieAuth(),
    ApiOperation({ summary: '6. Đăng xuất (Thu hồi refresh token và xóa Cookie)' }),
    ApiResponse({ status: 200, description: 'Đăng xuất thành công' }),
    __param(0, Req()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    Public(),
    Throttle({ default: { limit: 20, ttl: 60000 } }),
    Post('forgot-password'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: '7. Quên mật khẩu (Gửi OTP đặt lại mật khẩu qua email)' }),
    ApiResponse({ status: 200, description: 'Thông báo gửi OTP (chống dò email)' }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ForgotPasswordDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "forgotPassword", null);
__decorate([
    Public(),
    Throttle({ default: { limit: 20, ttl: 60000 } }),
    Post('reset-password'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: '8. Đặt lại mật khẩu mới (Xác thực với OTP)' }),
    ApiResponse({ status: 200, description: 'Đặt lại mật khẩu thành công' }),
    ApiResponse({ status: 400, description: 'Mã OTP sai, hết hạn hoặc mật khẩu không khớp' }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ResetPasswordDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetPassword", null);
__decorate([
    Get('me'),
    HttpCode(HttpStatus.OK),
    ApiBearerAuth(),
    ApiOperation({ summary: '9. Lấy thông tin cá nhân của tài khoản hiện tại' }),
    ApiResponse({ status: 200, description: 'Thông tin tài khoản hiện tại' }),
    ApiResponse({ status: 401, description: 'Chưa đăng nhập hoặc token không hợp lệ' }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getMe", null);
__decorate([
    Patch('users/:id/role'),
    HttpCode(HttpStatus.OK),
    UseGuards(RolesGuard),
    Roles(Role.ADMIN),
    ApiBearerAuth(),
    ApiOperation({ summary: '10. Phân quyền tài khoản (Chỉ ADMIN được quyền thực hiện)' }),
    ApiParam({
        name: 'id',
        description: 'ID người dùng cần phân quyền',
        example: '6708df1234567890abcdef12',
    }),
    ApiResponse({ status: 200, description: 'Phân quyền thành công' }),
    ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ hoặc Admin tự hạ quyền chính mình' }),
    ApiResponse({ status: 403, description: 'Từ chối truy cập (yêu cầu quyền ADMIN)' }),
    ApiResponse({ status: 404, description: 'Không tìm thấy người dùng' }),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, AssignRoleDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "assignRole", null);
__decorate([
    Get('admin-test'),
    HttpCode(HttpStatus.OK),
    UseGuards(RolesGuard),
    Roles(Role.ADMIN),
    ApiBearerAuth(),
    ApiOperation({ summary: '11. Endpoint kiểm tra phân quyền - Chỉ dành cho ADMIN' }),
    ApiResponse({ status: 200, description: 'Truy cập thành công với quyền ADMIN' }),
    ApiResponse({ status: 403, description: 'Từ chối truy cập (thiếu quyền ADMIN)' }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "testAdminRole", null);
__decorate([
    Get('instructor-test'),
    HttpCode(HttpStatus.OK),
    UseGuards(RolesGuard),
    Roles(Role.INSTRUCTOR, Role.ADMIN),
    ApiBearerAuth(),
    ApiOperation({ summary: '12. Endpoint kiểm tra phân quyền - Dành cho GIẢNG VIÊN và ADMIN' }),
    ApiResponse({ status: 200, description: 'Truy cập thành công với quyền INSTRUCTOR/ADMIN' }),
    ApiResponse({ status: 403, description: 'Từ chối truy cập (thiếu quyền)' }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "testInstructorRole", null);
AuthController = __decorate([
    ApiTags('Authentication & Authorization'),
    Controller('auth'),
    __metadata("design:paramtypes", [AuthService])
], AuthController);
export { AuthController };
//# sourceMappingURL=auth.controller.js.map