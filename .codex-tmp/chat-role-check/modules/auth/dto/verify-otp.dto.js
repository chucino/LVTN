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
import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';
export class VerifyOtpDto {
    email;
    otp;
}
__decorate([
    ApiProperty({ example: 'nguyenvana@gmail.com', description: 'Email cần xác thực' }),
    IsEmail({}, { message: 'Định dạng email không hợp lệ' }),
    IsNotEmpty({ message: 'Email không được để trống' }),
    __metadata("design:type", String)
], VerifyOtpDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ example: '123456', description: 'Mã OTP gồm 6 chữ số' }),
    IsString({ message: 'OTP phải là chuỗi' }),
    Length(6, 6, { message: 'Mã OTP phải có đúng 6 chữ số' }),
    __metadata("design:type", String)
], VerifyOtpDto.prototype, "otp", void 0);
//# sourceMappingURL=verify-otp.dto.js.map