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
var AuthService_1;
import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, UnauthorizedException, } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as argon2 from 'argon2';
import crypto from 'node:crypto';
import { UsersService } from '../users/users.service.js';
import { MailService } from '../mail/mail.service.js';
import { Otp, OtpPurpose } from './schemas/otp.schema.js';
import { RefreshToken, } from './schemas/refresh-token.schema.js';
import { Role } from '../../common/constants/roles.enum.js';
import { UserStatus } from '../../common/constants/user-status.enum.js';
let AuthService = AuthService_1 = class AuthService {
    usersService;
    mailService;
    jwtService;
    configService;
    otpModel;
    refreshTokenModel;
    logger = new Logger(AuthService_1.name);
    constructor(usersService, mailService, jwtService, configService, otpModel, refreshTokenModel) {
        this.usersService = usersService;
        this.mailService = mailService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.otpModel = otpModel;
        this.refreshTokenModel = refreshTokenModel;
    }
    generateOtp() {
        return crypto.randomInt(100000, 1000000).toString();
    }
    async hashValue(val) {
        return argon2.hash(val);
    }
    async verifyHash(hash, plain) {
        try {
            return await argon2.verify(hash, plain);
        }
        catch {
            return false;
        }
    }
    async generateAccessToken(payload) {
        const secret = this.configService.get('JWT_ACCESS_SECRET');
        const expiresIn = this.configService.get('JWT_ACCESS_TTL', '15m');
        return this.jwtService.signAsync(payload, {
            secret,
            expiresIn: expiresIn,
        });
    }
    async generateRefreshToken(userId) {
        const tokenId = new Types.ObjectId();
        const rawToken = `${tokenId.toHexString()}.${crypto.randomBytes(40).toString('hex')}`;
        const tokenHash = await this.hashValue(rawToken);
        const ttlDays = 7;
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + ttlDays);
        await this.refreshTokenModel.create({
            _id: tokenId,
            userId: new Types.ObjectId(userId),
            tokenHash,
            expiresAt,
            isRevoked: false,
        });
        return rawToken;
    }
    async findRefreshToken(rawToken) {
        const selector = /^([a-f0-9]{24})\.[a-f0-9]{80}$/.exec(rawToken);
        if (selector) {
            const record = await this.refreshTokenModel.findOne({
                _id: new Types.ObjectId(selector[1]),
                expiresAt: { $gt: new Date() },
            });
            return record && (await this.verifyHash(record.tokenHash, rawToken))
                ? record
                : null;
        }
        if (!/^[a-f0-9]{80}$/.test(rawToken))
            return null;
        const records = await this.refreshTokenModel
            .find({
            expiresAt: { $gt: new Date() },
        })
            .sort({ isRevoked: 1, _id: -1 });
        for (const record of records) {
            if (await this.verifyHash(record.tokenHash, rawToken))
                return record;
        }
        return null;
    }
    async register(registerDto) {
        if (registerDto.password !== registerDto.confirmPassword) {
            throw new BadRequestException('Mật khẩu và xác nhận mật khẩu không khớp');
        }
        const email = registerDto.email.toLowerCase();
        const existingUser = await this.usersService.findByEmail(email);
        if (existingUser && existingUser.status === UserStatus.ACTIVE) {
            throw new ConflictException('Email này đã được sử dụng trên hệ thống');
        }
        if (existingUser && existingUser.status === UserStatus.LOCKED) {
            throw new UnauthorizedException('Tài khoản liên kết với email này đã bị khóa');
        }
        const passwordHash = await this.hashValue(registerDto.password);
        const interestedCategories = registerDto.interestedCategories ?? registerDto.targetFields ?? [];
        if (existingUser && existingUser.status === UserStatus.PENDING) {
            await this.usersService.update(existingUser.id, {
                fullName: registerDto.fullName,
                passwordHash,
                dateOfBirth: registerDto.dateOfBirth
                    ? new Date(registerDto.dateOfBirth)
                    : undefined,
                occupation: registerDto.occupation,
                avatar: registerDto.avatar,
                interestedCategories: interestedCategories.map((item) => typeof item === 'string' && Types.ObjectId.isValid(item)
                    ? new Types.ObjectId(item)
                    : item),
            });
        }
        else {
            await this.usersService.create({
                fullName: registerDto.fullName,
                email,
                passwordHash,
                dateOfBirth: registerDto.dateOfBirth,
                occupation: registerDto.occupation,
                avatar: registerDto.avatar,
                interestedCategories,
                status: UserStatus.PENDING,
            });
        }
        const otp = this.generateOtp();
        const codeHash = await this.hashValue(otp);
        const ttlMinutes = this.configService.get('OTP_TTL_MINUTES', 5);
        const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
        await this.otpModel.deleteMany({
            email,
            purpose: OtpPurpose.REGISTER,
        });
        await this.otpModel.create({
            email,
            codeHash,
            purpose: OtpPurpose.REGISTER,
            expiresAt,
            failedAttempts: 0,
            lastSentAt: new Date(),
            isUsed: false,
        });
        await this.mailService.sendRegisterOtp(email, otp);
        return {
            message: 'Mã xác thực OTP đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư.',
            email,
        };
    }
    async verifyRegisterOtp(verifyOtpDto) {
        const email = verifyOtpDto.email.toLowerCase();
        const otpRecord = await this.otpModel.findOne({
            email,
            purpose: OtpPurpose.REGISTER,
            isUsed: false,
        });
        if (!otpRecord) {
            throw new BadRequestException('Mã OTP không tồn tại hoặc đã được sử dụng');
        }
        if (new Date() > otpRecord.expiresAt) {
            throw new BadRequestException('Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã');
        }
        const maxAttempts = this.configService.get('OTP_MAX_ATTEMPTS', 5);
        if (otpRecord.failedAttempts >= maxAttempts) {
            throw new BadRequestException('Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu mã mới');
        }
        const isMatch = await this.verifyHash(otpRecord.codeHash, verifyOtpDto.otp);
        if (!isMatch) {
            otpRecord.failedAttempts += 1;
            await otpRecord.save();
            const remainingAttempts = maxAttempts - otpRecord.failedAttempts;
            throw new BadRequestException(`Mã OTP không chính xác. Bạn còn ${remainingAttempts} lần thử`);
        }
        otpRecord.isUsed = true;
        await otpRecord.save();
        const user = await this.usersService.markActive(email);
        if (!user) {
            throw new NotFoundException('Không tìm thấy thông tin tài khoản người dùng');
        }
        const accessToken = await this.generateAccessToken({
            sub: user.id,
            email: user.email,
            role: user.role,
        });
        const refreshToken = await this.generateRefreshToken(user.id);
        return {
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                status: user.status,
                avatar: user.avatar,
                dateOfBirth: user.dateOfBirth,
                occupation: user.occupation,
                interestedCategories: user.interestedCategories,
            },
            accessToken,
            refreshToken,
        };
    }
    async resendOtp(resendOtpDto) {
        const email = resendOtpDto.email.toLowerCase();
        const cooldownSeconds = this.configService.get('OTP_RESEND_COOLDOWN_SECONDS', 60);
        const latestOtp = await this.otpModel
            .findOne({ email, purpose: resendOtpDto.purpose })
            .sort({ createdAt: -1 });
        if (latestOtp) {
            const timeSinceLastSent = (Date.now() - new Date(latestOtp.lastSentAt).getTime()) / 1000;
            if (timeSinceLastSent < cooldownSeconds) {
                const waitMore = Math.ceil(cooldownSeconds - timeSinceLastSent);
                throw new BadRequestException(`Vui lòng đợi thêm ${waitMore} giây trước khi yêu cầu gửi lại OTP`);
            }
        }
        const otp = this.generateOtp();
        const codeHash = await this.hashValue(otp);
        const ttlMinutes = this.configService.get('OTP_TTL_MINUTES', 5);
        const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
        await this.otpModel.deleteMany({
            email,
            purpose: resendOtpDto.purpose,
        });
        await this.otpModel.create({
            email,
            codeHash,
            purpose: resendOtpDto.purpose,
            expiresAt,
            failedAttempts: 0,
            lastSentAt: new Date(),
            isUsed: false,
        });
        if (resendOtpDto.purpose === OtpPurpose.REGISTER) {
            await this.mailService.sendRegisterOtp(email, otp);
        }
        else {
            await this.mailService.sendForgotPasswordOtp(email, otp);
        }
        return {
            message: 'Mã OTP mới đã được gửi thành công đến email của bạn',
            email,
        };
    }
    async login(loginDto) {
        const email = loginDto.email.toLowerCase();
        const user = await this.usersService.findByEmail(email, true);
        if (!user) {
            throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
        }
        if (user.status === UserStatus.PENDING) {
            throw new UnauthorizedException('Tài khoản chưa được xác thực email. Vui lòng xác thực mã OTP để tiếp tục');
        }
        if (user.status === UserStatus.LOCKED) {
            throw new UnauthorizedException('Tài khoản này đã bị khóa. Vui lòng liên hệ quản trị viên');
        }
        const isPasswordValid = await this.verifyHash(user.passwordHash, loginDto.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
        }
        const accessToken = await this.generateAccessToken({
            sub: user.id,
            email: user.email,
            role: user.role,
        });
        const refreshToken = await this.generateRefreshToken(user.id);
        return {
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                status: user.status,
                avatar: user.avatar,
                dateOfBirth: user.dateOfBirth,
                occupation: user.occupation,
                interestedCategories: user.interestedCategories,
            },
            accessToken,
            refreshToken,
        };
    }
    async refresh(rawRefreshToken) {
        if (!rawRefreshToken) {
            throw new UnauthorizedException('Không tìm thấy refresh token trong cookie');
        }
        const matchedTokenRecord = await this.findRefreshToken(rawRefreshToken);
        if (!matchedTokenRecord) {
            throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã hết hạn');
        }
        if (matchedTokenRecord.isRevoked) {
            await this.refreshTokenModel.updateMany({ userId: matchedTokenRecord.userId }, { isRevoked: true });
            this.logger.warn(`Phát hiện nghi vấn rò rỉ token cho userId: ${matchedTokenRecord.userId}. Đã thu hồi toàn bộ token của người dùng.`);
            throw new UnauthorizedException('Phát hiện hành vi token không an toàn. Tất cả phiên đăng nhập đã bị vô hiệu hóa');
        }
        matchedTokenRecord.isRevoked = true;
        await matchedTokenRecord.save();
        const user = await this.usersService.findById(matchedTokenRecord.userId.toString());
        if (!user || user.status !== UserStatus.ACTIVE) {
            throw new UnauthorizedException('Tài khoản người dùng không còn khả dụng hoặc đã bị khóa');
        }
        const newAccessToken = await this.generateAccessToken({
            sub: user.id,
            email: user.email,
            role: user.role,
        });
        const newRefreshToken = await this.generateRefreshToken(user.id);
        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        };
    }
    async logout(rawRefreshToken) {
        if (!rawRefreshToken) {
            return { message: 'Đăng xuất thành công' };
        }
        const record = await this.findRefreshToken(rawRefreshToken);
        if (record && !record.isRevoked) {
            record.isRevoked = true;
            await record.save();
        }
        return { message: 'Đăng xuất thành công' };
    }
    async forgotPassword(forgotPasswordDto) {
        const email = forgotPasswordDto.email.toLowerCase();
        const user = await this.usersService.findByEmail(email);
        const successResponse = {
            message: 'Nếu email tồn tại trên hệ thống, mã xác thực OTP đã được gửi đến hộp thư của bạn.',
        };
        if (!user || user.status !== UserStatus.ACTIVE) {
            return successResponse;
        }
        const otp = this.generateOtp();
        const codeHash = await this.hashValue(otp);
        const ttlMinutes = this.configService.get('OTP_TTL_MINUTES', 5);
        const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
        await this.otpModel.deleteMany({
            email,
            purpose: OtpPurpose.RESET_PASSWORD,
        });
        await this.otpModel.create({
            email,
            codeHash,
            purpose: OtpPurpose.RESET_PASSWORD,
            expiresAt,
            failedAttempts: 0,
            lastSentAt: new Date(),
            isUsed: false,
        });
        try {
            await this.mailService.sendForgotPasswordOtp(email, otp);
        }
        catch (err) {
            this.logger.error('Lỗi khi gửi mail quên mật khẩu:', err);
        }
        return successResponse;
    }
    async resetPassword(resetPasswordDto) {
        if (resetPasswordDto.newPassword !== resetPasswordDto.confirmPassword) {
            throw new BadRequestException('Mật khẩu mới và xác nhận mật khẩu không khớp');
        }
        const email = resetPasswordDto.email.toLowerCase();
        const otpRecord = await this.otpModel.findOne({
            email,
            purpose: OtpPurpose.RESET_PASSWORD,
            isUsed: false,
        });
        if (!otpRecord) {
            throw new BadRequestException('Mã OTP không hợp lệ hoặc đã được sử dụng');
        }
        if (new Date() > otpRecord.expiresAt) {
            throw new BadRequestException('Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới');
        }
        const maxAttempts = this.configService.get('OTP_MAX_ATTEMPTS', 5);
        if (otpRecord.failedAttempts >= maxAttempts) {
            throw new BadRequestException('Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu mã mới');
        }
        const isMatch = await this.verifyHash(otpRecord.codeHash, resetPasswordDto.otp);
        if (!isMatch) {
            otpRecord.failedAttempts += 1;
            await otpRecord.save();
            const remaining = maxAttempts - otpRecord.failedAttempts;
            throw new BadRequestException(`Mã OTP không chính xác. Bạn còn ${remaining} lần thử`);
        }
        otpRecord.isUsed = true;
        await otpRecord.save();
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new NotFoundException('Người dùng không tồn tại');
        }
        const newPasswordHash = await this.hashValue(resetPasswordDto.newPassword);
        await this.usersService.updatePassword(user.id, newPasswordHash);
        await this.refreshTokenModel.updateMany({ userId: user._id }, { isRevoked: true });
        return {
            message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.',
        };
    }
    async getMe(userId) {
        const user = await this.usersService.findById(userId);
        if (!user) {
            throw new NotFoundException('Không tìm thấy người dùng');
        }
        return {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            status: user.status,
            avatar: user.avatar,
            dateOfBirth: user.dateOfBirth,
            occupation: user.occupation,
            interestedCategories: user.interestedCategories,
            createdAt: user.createdAt,
        };
    }
    async assignRole(currentAdminId, targetUserId, newRole) {
        if (currentAdminId === targetUserId && newRole !== Role.ADMIN) {
            throw new BadRequestException('Quản trị viên không thể tự hạ quyền ADMIN của chính mình nhằm đảm bảo an toàn hệ thống.');
        }
        const targetUser = await this.usersService.findById(targetUserId);
        if (!targetUser) {
            throw new NotFoundException('Không tìm thấy tài khoản người dùng cần phân quyền');
        }
        const updatedUser = await this.usersService.updateRole(targetUserId, newRole);
        if (!updatedUser) {
            throw new BadRequestException('Không thể cập nhật vai trò cho người dùng');
        }
        await this.refreshTokenModel.updateMany({ userId: updatedUser._id }, { isRevoked: true });
        return {
            message: `Phân quyền thành công cho tài khoản sang vai trò ${newRole}`,
            user: {
                id: updatedUser.id,
                fullName: updatedUser.fullName,
                email: updatedUser.email,
                role: updatedUser.role,
                status: updatedUser.status,
                avatar: updatedUser.avatar,
                dateOfBirth: updatedUser.dateOfBirth,
                occupation: updatedUser.occupation,
                interestedCategories: updatedUser.interestedCategories,
            },
        };
    }
};
AuthService = AuthService_1 = __decorate([
    Injectable(),
    __param(4, InjectModel(Otp.name)),
    __param(5, InjectModel(RefreshToken.name)),
    __metadata("design:paramtypes", [UsersService,
        MailService,
        JwtService,
        ConfigService,
        Model,
        Model])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map