import { type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { CreateManageUserDto, ManageUserIdParamsDto, ManageUserQueryDto, UpdateManageUserRoleDto, UpdateManageUserStatusDto } from './dto/manage-user.dto.js';
import { UsersService } from './users.service.js';
export declare class ManageUsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    listUsers(query: ManageUserQueryDto): Promise<{
        items: import("./users.service.js").SerializedUser[];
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
    createUser(dto: CreateManageUserDto): Promise<{
        message: string;
        user: import("./users.service.js").SerializedUser;
    }>;
    updateRole(params: ManageUserIdParamsDto, dto: UpdateManageUserRoleDto, currentUser: CurrentUserData): Promise<{
        message: string;
        user: import("./users.service.js").SerializedUser;
    }>;
    updateStatus(params: ManageUserIdParamsDto, dto: UpdateManageUserStatusDto, currentUser: CurrentUserData): Promise<{
        message: string;
        user: import("./users.service.js").SerializedUser;
    }>;
}
