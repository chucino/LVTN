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
import { IsArray, IsDateString, IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, } from 'class-validator';
export class RegisterDto {
    fullName;
    email;
    password;
    confirmPassword;
    dateOfBirth;
    occupation;
    avatar;
    interestedCategories;
    targetFields;
}
__decorate([
    ApiProperty({ example: 'Nguyễn Văn A', description: 'Họ và tên của người dùng' }),
    IsString({ message: 'Họ tên phải là chuỗi ký tự' }),
    IsNotEmpty({ message: 'Họ và tên không được để trống' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "fullName", void 0);
__decorate([
    ApiProperty({ example: 'nguyenvana@gmail.com', description: 'Email đăng ký' }),
    IsEmail({}, { message: 'Định dạng email không hợp lệ' }),
    IsNotEmpty({ message: 'Email không được để trống' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ example: 'Matkhau@123', description: 'Mật khẩu tối thiểu 6 ký tự' }),
    IsString({ message: 'Mật khẩu phải là chuỗi ký tự' }),
    MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "password", void 0);
__decorate([
    ApiProperty({ example: 'Matkhau@123', description: 'Xác nhận lại mật khẩu' }),
    IsString({ message: 'Xác nhận mật khẩu phải là chuỗi ký tự' }),
    IsNotEmpty({ message: 'Xác nhận mật khẩu không được để trống' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "confirmPassword", void 0);
__decorate([
    ApiPropertyOptional({ example: '2001-05-15', description: 'Ngày sinh (YYYY-MM-DD)' }),
    IsOptional(),
    IsDateString({}, { message: 'Ngày sinh phải đúng định dạng ngày YYYY-MM-DD' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "dateOfBirth", void 0);
__decorate([
    ApiPropertyOptional({ example: 'Sinh viên', description: 'Nghề nghiệp hiện tại' }),
    IsOptional(),
    IsString({ message: 'Nghề nghiệp phải là chuỗi ký tự' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "occupation", void 0);
__decorate([
    ApiPropertyOptional({ example: 'https://example.com/avatar.jpg', description: 'Đường dẫn ảnh đại diện' }),
    IsOptional(),
    IsString({ message: 'Avatar phải là chuỗi đường dẫn' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "avatar", void 0);
__decorate([
    ApiPropertyOptional({
        example: ['6708df1234567890abcdef12', '6708df1234567890abcdef34'],
        description: 'Danh sách ID các lĩnh vực muốn học (tham chiếu Category)',
        type: [String],
    }),
    IsOptional(),
    IsArray({ message: 'Lĩnh vực muốn học phải là một danh sách' }),
    IsString({ each: true, message: 'Từng ID lĩnh vực phải là chuỗi ký tự' }),
    __metadata("design:type", Array)
], RegisterDto.prototype, "interestedCategories", void 0);
__decorate([
    ApiPropertyOptional({
        description: 'Bí danh cũ của interestedCategories (tương thích ngược)',
        type: [String],
    }),
    IsOptional(),
    IsArray(),
    __metadata("design:type", Array)
], RegisterDto.prototype, "targetFields", void 0);
//# sourceMappingURL=register.dto.js.map