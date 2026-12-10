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
import { IsEmail, IsEnum, IsNotEmpty } from 'class-validator';
import { OtpPurpose } from '../schemas/otp.schema.js';
export class ResendOtpDto {
    email;
    purpose;
}
__decorate([
    ApiProperty({ example: 'nguyenvana@gmail.com', description: 'Email cần gửi lại OTP' }),
    IsEmail({}, { message: 'Định dạng email không hợp lệ' }),
    IsNotEmpty({ message: 'Email không được để trống' }),
    __metadata("design:type", String)
], ResendOtpDto.prototype, "email", void 0);
__decorate([
    ApiProperty({
        example: OtpPurpose.REGISTER,
        enum: OtpPurpose,
        description: 'Mục đích OTP: REGISTER hoặc RESET_PASSWORD',
    }),
    IsEnum(OtpPurpose, { message: 'Mục đích OTP phải là REGISTER hoặc RESET_PASSWORD' }),
    __metadata("design:type", String)
], ResendOtpDto.prototype, "purpose", void 0);
//# sourceMappingURL=resend-otp.dto.js.map