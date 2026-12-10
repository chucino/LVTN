import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { CertificatesService } from './certificates.service.js';
import { CertificateResponseDto, CertificateVerifyResponseDto } from './dto/certificate-response.dto.js';
export declare class CertificatesController {
    private readonly certificatesService;
    constructor(certificatesService: CertificatesService);
    getMyCertificates(user: CurrentUserData): Promise<CertificateResponseDto[]>;
    verifyCertificate(code: string): Promise<CertificateVerifyResponseDto>;
}
