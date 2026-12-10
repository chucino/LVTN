var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsEmail, IsEnum, IsIn, IsInt, IsMongoId, IsOptional, IsString, Length, Max, MaxLength, Min, MinLength, } from 'class-validator';
import { Role } from '../../../common/constants/roles.enum.js';
import { UserStatus } from '../../../common/constants/user-status.enum.js';
export var ManageUserSort;
(function (ManageUserSort) {
    ManageUserSort["NEWEST"] = "newest";
    ManageUserSort["OLDEST"] = "oldest";
    ManageUserSort["NAME_ASC"] = "name_asc";
})(ManageUserSort || (ManageUserSort = {}));
export class ManageUserQueryDto {
    keyword;
    role;
    status;
    sort = ManageUserSort.NEWEST;
    page = 1;
    limit = 12;
}
__decorate([
    ApiPropertyOptional({ example: 'nguyen', maxLength: 100 }),
    IsOptional(),
    IsString(),
    Length(1, 100),
    __metadata("design:type", String)
], ManageUserQueryDto.prototype, "keyword", void 0);
__decorate([
    ApiPropertyOptional({ enum: Role }),
    IsOptional(),
    IsEnum(Role),
    __metadata("design:type", String)
], ManageUserQueryDto.prototype, "role", void 0);
__decorate([
    ApiPropertyOptional({ enum: UserStatus }),
    IsOptional(),
    IsEnum(UserStatus),
    __metadata("design:type", String)
], ManageUserQueryDto.prototype, "status", void 0);
__decorate([
    ApiPropertyOptional({ enum: ManageUserSort, default: ManageUserSort.NEWEST }),
    IsOptional(),
    IsEnum(ManageUserSort),
    __metadata("design:type", Object)
], ManageUserQueryDto.prototype, "sort", void 0);
__decorate([
    ApiPropertyOptional({ minimum: 1, default: 1 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Object)
], ManageUserQueryDto.prototype, "page", void 0);
__decorate([
    ApiPropertyOptional({ minimum: 1, maximum: 50, default: 12 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(50),
    __metadata("design:type", Object)
], ManageUserQueryDto.prototype, "limit", void 0);
export class CreateManageUserDto {
    fullName;
    email;
    password;
    role;
    occupation;
    dateOfBirth;
}
__decorate([
    ApiProperty({ example: 'Trần Minh Khoa', minLength: 2, maxLength: 100 }),
    IsString(),
    Length(2, 100),
    __metadata("design:type", String)
], CreateManageUserDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: 'khoa.instructor@nextcode.vn' }),
    IsEmail({}, { message: 'Email không hợp lệ' }),
    __metadata("design:type", String)
], CreateManageUserDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ example: 'Instructor@123', minLength: 8, maxLength: 64 }),
    IsString(),
    MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' }),
    MaxLength(64),
    __metadata("design:type", String)
], CreateManageUserDto.prototype, "password", void 0);
__decorate([
    ApiProperty({ enum: Role, example: Role.INSTRUCTOR }),
    IsEnum(Role),
    __metadata("design:type", String)
], CreateManageUserDto.prototype, "role", void 0);
__decorate([
    ApiPropertyOptional({ example: 'Giảng viên Backend', maxLength: 150 }),
    IsOptional(),
    IsString(),
    MaxLength(150),
    __metadata("design:type", String)
], CreateManageUserDto.prototype, "occupation", void 0);
__decorate([
    ApiPropertyOptional({ example: '1995-05-20' }),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateManageUserDto.prototype, "dateOfBirth", void 0);
export class UpdateManageUserRoleDto {
    role;
}
__decorate([
    ApiProperty({ enum: Role, example: Role.INSTRUCTOR }),
    IsEnum(Role, { message: 'Vai trò không hợp lệ' }),
    __metadata("design:type", String)
], UpdateManageUserRoleDto.prototype, "role", void 0);
export class UpdateManageUserStatusDto {
    status;
}
__decorate([
    ApiProperty({
        enum: [UserStatus.ACTIVE, UserStatus.LOCKED],
        example: UserStatus.LOCKED,
    }),
    IsIn([UserStatus.ACTIVE, UserStatus.LOCKED], {
        message: 'Trạng thái chỉ nhận ACTIVE hoặc LOCKED',
    }),
    __metadata("design:type", String)
], UpdateManageUserStatusDto.prototype, "status", void 0);
export class ManageUserIdParamsDto {
    id;
}
__decorate([
    ApiProperty({ example: '6650c1f6f2f4f6e4c8bfe123' }),
    IsMongoId({ message: 'ID người dùng không hợp lệ' }),
    __metadata("design:type", String)
], ManageUserIdParamsDto.prototype, "id", void 0);
//# sourceMappingURL=manage-user.dto.js.map