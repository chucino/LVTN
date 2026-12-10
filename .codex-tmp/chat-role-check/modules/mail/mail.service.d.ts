import { ConfigService } from '@nestjs/config';
export declare class MailService {
    private readonly configService;
    private readonly logger;
    private transporter;
    constructor(configService: ConfigService);
    sendRegisterOtp(email: string, otp: string): Promise<boolean>;
    sendForgotPasswordOtp(email: string, otp: string): Promise<boolean>;
}
