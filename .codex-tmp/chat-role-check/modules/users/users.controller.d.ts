import { type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { ChangePasswordDto, UpdateProfileDto } from './dto/user-profile.dto.js';
import { UsersService } from './users.service.js';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(currentUser: CurrentUserData): Promise<import("./users.service.js").SerializedUser>;
    updateProfile(currentUser: CurrentUserData, dto: UpdateProfileDto): Promise<{
        message: string;
        user: import("./users.service.js").SerializedUser;
    }>;
    changePassword(currentUser: CurrentUserData, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
