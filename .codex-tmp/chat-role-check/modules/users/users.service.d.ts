import { OnApplicationBootstrap } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema.js';
import { Role } from '../../common/constants/roles.enum.js';
import { UserStatus } from '../../common/constants/user-status.enum.js';
import { UploadsService } from '../uploads/uploads.service.js';
import { RefreshTokenDocument } from '../auth/schemas/refresh-token.schema.js';
import { ChangePasswordDto, UpdateProfileDto } from './dto/user-profile.dto.js';
import { CreateManageUserDto, ManageUserQueryDto } from './dto/manage-user.dto.js';
export interface SerializedUser {
    id: string;
    fullName: string;
    email: string;
    role: Role;
    status: string;
    avatar: string | null;
    dateOfBirth: Date | null;
    occupation: string | null;
    interestedCategories: string[];
    createdAt?: Date;
    updatedAt?: Date;
}
export declare class UsersService implements OnApplicationBootstrap {
    private readonly userModel;
    private readonly uploadsService?;
    private readonly refreshTokenModel?;
    private readonly logger;
    constructor(userModel: Model<UserDocument>, uploadsService?: UploadsService | undefined, refreshTokenModel?: Model<RefreshTokenDocument> | undefined);
    onApplicationBootstrap(): Promise<void>;
    serializeUser(user: UserDocument | Record<string, any>): SerializedUser;
    create(data: {
        fullName: string;
        email: string;
        passwordHash: string;
        dateOfBirth?: Date | string | null;
        occupation?: string | null;
        avatar?: string | null;
        role?: Role;
        status?: string;
        interestedCategories?: (Types.ObjectId | string)[];
    }): Promise<UserDocument>;
    findByEmail(email: string, includePassword?: boolean): Promise<UserDocument | null>;
    findById(id: string, includePassword?: boolean): Promise<UserDocument | null>;
    findActiveInstructors(): Promise<Array<{
        id: string;
        fullName: string;
        email: string;
    }>>;
    isActiveInstructor(id: string): Promise<boolean>;
    markActive(email: string): Promise<UserDocument | null>;
    updateRole(id: string, role: Role): Promise<UserDocument | null>;
    updateStatus(id: string, status: UserStatus): Promise<UserDocument | null>;
    updatePassword(id: string, passwordHash: string): Promise<UserDocument | null>;
    update(id: string, updateData: Partial<User>): Promise<UserDocument | null>;
    getProfile(userId: string): Promise<SerializedUser>;
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<{
        message: string;
        user: SerializedUser;
    }>;
    changePassword(userId: string, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    listManageUsers(query: ManageUserQueryDto): Promise<{
        items: SerializedUser[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        stats: {
            total: number;
            students: number;
            instructors: number;
            admins: number;
            locked: number;
        };
    }>;
    createManageUser(dto: CreateManageUserDto): Promise<{
        message: string;
        user: SerializedUser;
    }>;
    updateManageUserRole(currentAdminId: string, targetUserId: string, role: Role): Promise<{
        message: string;
        user: SerializedUser;
    }>;
    updateManageUserStatus(currentAdminId: string, targetUserId: string, status: UserStatus.ACTIVE | UserStatus.LOCKED): Promise<{
        message: string;
        user: SerializedUser;
    }>;
}
