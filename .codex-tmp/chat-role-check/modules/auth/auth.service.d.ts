import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Model, Types } from 'mongoose';
import { UsersService } from '../users/users.service.js';
import { MailService } from '../mail/mail.service.js';
import { OtpDocument } from './schemas/otp.schema.js';
import { RefreshTokenDocument } from './schemas/refresh-token.schema.js';
import { RegisterDto } from './dto/register.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import { ResendOtpDto } from './dto/resend-otp.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { Role } from '../../common/constants/roles.enum.js';
export declare class AuthService {
    private readonly usersService;
    private readonly mailService;
    private readonly jwtService;
    private readonly configService;
    private readonly otpModel;
    private readonly refreshTokenModel;
    private readonly logger;
    constructor(usersService: UsersService, mailService: MailService, jwtService: JwtService, configService: ConfigService, otpModel: Model<OtpDocument>, refreshTokenModel: Model<RefreshTokenDocument>);
    private generateOtp;
    private hashValue;
    private verifyHash;
    generateAccessToken(payload: {
        sub: string;
        email: string;
        role: string;
    }): Promise<string>;
    generateRefreshToken(userId: string): Promise<string>;
    private findRefreshToken;
    register(registerDto: RegisterDto): Promise<{
        message: string;
        email: string;
    }>;
    verifyRegisterOtp(verifyOtpDto: VerifyOtpDto): Promise<{
        user: {
            id: string;
            fullName: string;
            email: string;
            role: Role;
            status: string;
            avatar: string | undefined;
            dateOfBirth: Date | undefined;
            occupation: string | undefined;
            interestedCategories: (string | Types.ObjectId)[];
        };
        accessToken: string;
        refreshToken: string;
    }>;
    resendOtp(resendOtpDto: ResendOtpDto): Promise<{
        message: string;
        email: string;
    }>;
    login(loginDto: LoginDto): Promise<{
        user: {
            id: string;
            fullName: string;
            email: string;
            role: Role;
            status: string;
            avatar: string | undefined;
            dateOfBirth: Date | undefined;
            occupation: string | undefined;
            interestedCategories: (string | Types.ObjectId)[];
        };
        accessToken: string;
        refreshToken: string;
    }>;
    refresh(rawRefreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(rawRefreshToken?: string): Promise<{
        message: string;
    }>;
    forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    getMe(userId: string): Promise<{
        id: string;
        fullName: string;
        email: string;
        role: Role;
        status: string;
        avatar: string | undefined;
        dateOfBirth: Date | undefined;
        occupation: string | undefined;
        interestedCategories: (string | Types.ObjectId)[];
        createdAt: any;
    }>;
    assignRole(currentAdminId: string, targetUserId: string, newRole: Role): Promise<{
        message: string;
        user: {
            id: string;
            fullName: string;
            email: string;
            role: Role;
            status: string;
            avatar: string | undefined;
            dateOfBirth: Date | undefined;
            occupation: string | undefined;
            interestedCategories: (string | Types.ObjectId)[];
        };
    }>;
}
