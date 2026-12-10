import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import { ResendOtpDto } from './dto/resend-otp.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { AssignRoleDto } from './dto/assign-role.dto.js';
import { Role } from '../../common/constants/roles.enum.js';
import { type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    private resolveClientPort;
    private getRefreshTokenCookieName;
    private getRefreshTokenFromCookies;
    private setRefreshTokenCookie;
    private clearRefreshTokenCookie;
    register(registerDto: RegisterDto): Promise<{
        message: string;
        email: string;
    }>;
    verifyRegisterOtp(verifyOtpDto: VerifyOtpDto, req: Request, res: Response): Promise<{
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
            interestedCategories: (string | import("mongoose").Types.ObjectId)[];
        };
        accessToken: string;
    }>;
    resendOtp(resendOtpDto: ResendOtpDto): Promise<{
        message: string;
        email: string;
    }>;
    login(loginDto: LoginDto, req: Request, res: Response): Promise<{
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
            interestedCategories: (string | import("mongoose").Types.ObjectId)[];
        };
        accessToken: string;
    }>;
    refresh(req: Request, res: Response): Promise<{
        accessToken: string;
    }>;
    logout(req: Request, res: Response): Promise<{
        message: string;
    }>;
    forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    getMe(currentUser: CurrentUserData): Promise<{
        id: string;
        fullName: string;
        email: string;
        role: Role;
        status: string;
        avatar: string | undefined;
        dateOfBirth: Date | undefined;
        occupation: string | undefined;
        interestedCategories: (string | import("mongoose").Types.ObjectId)[];
        createdAt: any;
    }>;
    assignRole(targetUserId: string, assignRoleDto: AssignRoleDto, currentUser: CurrentUserData): Promise<{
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
            interestedCategories: (string | import("mongoose").Types.ObjectId)[];
        };
    }>;
    testAdminRole(currentUser: CurrentUserData): Promise<{
        message: string;
        user: CurrentUserData;
    }>;
    testInstructorRole(currentUser: CurrentUserData): Promise<{
        message: string;
        user: CurrentUserData;
    }>;
}
