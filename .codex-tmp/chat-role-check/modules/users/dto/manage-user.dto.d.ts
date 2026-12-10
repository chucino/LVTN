import { Role } from '../../../common/constants/roles.enum.js';
import { UserStatus } from '../../../common/constants/user-status.enum.js';
export declare enum ManageUserSort {
    NEWEST = "newest",
    OLDEST = "oldest",
    NAME_ASC = "name_asc"
}
export declare class ManageUserQueryDto {
    keyword?: string;
    role?: Role;
    status?: UserStatus;
    sort: ManageUserSort;
    page: number;
    limit: number;
}
export declare class CreateManageUserDto {
    fullName: string;
    email: string;
    password: string;
    role: Role;
    occupation?: string;
    dateOfBirth?: string;
}
export declare class UpdateManageUserRoleDto {
    role: Role;
}
export declare class UpdateManageUserStatusDto {
    status: UserStatus.ACTIVE | UserStatus.LOCKED;
}
export declare class ManageUserIdParamsDto {
    id: string;
}
