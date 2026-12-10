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
import { ArrayMaxSize, IsArray, IsDateString, IsOptional, IsString, IsUrl, Length, MaxLength, MinLength, ValidateIf, } from 'class-validator';
export const LOCAL_AVATAR_PATTERN = /^\/public\/images\/avatars\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/;
export class UpdateProfileDto {
    fullName;
    dateOfBirth;
    occupation;
    avatar;
    interestedCategories;
}
__decorate([
    ApiPropertyOptional({ example: 'Nguyễn Văn A', minLength: 2, maxLength: 100 }),
    IsOptional(),
    ValidateIf((object) => object.fullName !== undefined),
    IsString(),
    Length(2, 100),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "fullName", void 0);
__decorate([
    ApiPropertyOptional({
        example: '2001-08-15',
        nullable: true,
        description: 'Ngày sinh định dạng YYYY-MM-DD hoặc ISO',
    }),
    IsOptional(),
    ValidateIf((object) => object.dateOfBirth !== undefined &&
        object.dateOfBirth !== null &&
        object.dateOfBirth !== ''),
    IsDateString({}, { message: 'Ngày sinh không đúng định dạng hợp lệ' }),
    __metadata("design:type", Object)
], UpdateProfileDto.prototype, "dateOfBirth", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'Sinh viên Công nghệ thông tin',
        nullable: true,
        maxLength: 150,
    }),
    IsOptional(),
    ValidateIf((object) => object.occupation !== undefined && object.occupation !== null),
    IsString(),
    MaxLength(150),
    __metadata("design:type", Object)
], UpdateProfileDto.prototype, "occupation", void 0);
__decorate([
    ApiPropertyOptional({
        example: '/public/images/avatars/1730300000000-550e8400.webp',
        nullable: true,
        maxLength: 500,
        description: 'Đường dẫn ảnh đã tải lên (/public/images/avatars/...) hoặc URL HTTPS',
    }),
    IsOptional(),
    ValidateIf((object) => object.avatar !== undefined && object.avatar !== null),
    IsString(),
    MaxLength(500),
    ValidateIf((object) => typeof object.avatar === 'string' &&
        !LOCAL_AVATAR_PATTERN.test(object.avatar)),
    IsUrl({ protocols: ['https'], require_protocol: true }, {
        message: 'Ảnh đại diện phải là đường dẫn đã tải lên (/public/images/avatars/...) hoặc URL HTTPS hợp lệ',
    }),
    __metadata("design:type", Object)
], UpdateProfileDto.prototype, "avatar", void 0);
__decorate([
    ApiPropertyOptional({
        type: [String],
        example: ['Lập trình Web', 'Backend & DevOps'],
        maxItems: 20,
    }),
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    MaxLength(100, { each: true }),
    ArrayMaxSize(20),
    __metadata("design:type", Array)
], UpdateProfileDto.prototype, "interestedCategories", void 0);
export class ChangePasswordDto {
    currentPassword;
    newPassword;
    confirmPassword;
}
__decorate([
    ApiProperty({ example: 'OldPass@123', description: 'Mật khẩu hiện tại' }),
    IsString(),
    MinLength(1, { message: 'Vui lòng nhập mật khẩu hiện tại' }),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "currentPassword", void 0);
__decorate([
    ApiProperty({
        example: 'NewPass@123456',
        minLength: 8,
        maxLength: 64,
        description: 'Mật khẩu mới (tối thiểu 8 ký tự)',
    }),
    IsString(),
    MinLength(8, { message: 'Mật khẩu mới phải có ít nhất 8 ký tự' }),
    MaxLength(64, { message: 'Mật khẩu mới không được vượt quá 64 ký tự' }),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "newPassword", void 0);
__decorate([
    ApiProperty({
        example: 'NewPass@123456',
        minLength: 8,
        maxLength: 64,
        description: 'Xác nhận mật khẩu mới',
    }),
    IsString(),
    MinLength(8, { message: 'Xác nhận mật khẩu phải có ít nhất 8 ký tự' }),
    MaxLength(64),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "confirmPassword", void 0);
//# sourceMappingURL=user-profile.dto.js.map