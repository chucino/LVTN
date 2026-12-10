export declare const LOCAL_AVATAR_PATTERN: RegExp;
export declare class UpdateProfileDto {
    fullName?: string;
    dateOfBirth?: string | null;
    occupation?: string | null;
    avatar?: string | null;
    interestedCategories?: string[];
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}
