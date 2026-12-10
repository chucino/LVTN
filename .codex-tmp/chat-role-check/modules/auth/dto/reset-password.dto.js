var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length, MinLength } from 'class-validator';
export class ResetPasswordDto {
    email;
    otp;
    newPassword;
    confirmPassword;
}
__decorate([
    ApiProperty({ example: 'nguyenvana@gmail.com', description: 'Email tài khoản' }),
    IsEmail({}, { message: 'Định dạng email không hợp lệ' }),
    IsNotEmpty({ message: 'Email không được để trống' }),
    __metadata("design:type", String)
], ResetPasswordDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ example: '123456', description: 'Mã OTP nhận qua email' }),
    IsString({ message: 'OTP phải là chuỗi' }),
    Length(6, 6, { message: 'Mã OTP phải có đúng 6 chữ số' }),
    __metadata("design:type", String)
], ResetPasswordDto.prototype, "otp", void 0);
__decorate([
    ApiProperty({ example: 'MatkhauMoi@123', description: 'Mật khẩu mới (tối thiểu 6 ký tự)' }),
    IsString({ message: 'Mật khẩu mới phải là chuỗi ký tự' }),
    MinLength(6, { message: 'Mật khẩu mới phải có ít nhất 6 ký tự' }),
    __metadata("design:type", String)
], ResetPasswordDto.prototype, "newPassword", void 0);
__decorate([
    ApiProperty({ example: 'MatkhauMoi@123', description: 'Xác nhận lại mật khẩu mới' }),
    IsString({ message: 'Xác nhận mật khẩu phải là chuỗi ký tự' }),
    IsNotEmpty({ message: 'Xác nhận mật khẩu mới không được để trống' }),
    __metadata("design:type", String)
], ResetPasswordDto.prototype, "confirmPassword", void 0);
//# sourceMappingURL=reset-password.dto.js.map