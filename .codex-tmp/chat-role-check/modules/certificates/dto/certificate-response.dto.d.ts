import { CertificateStatus } from '../../../common/constants/learning.enum.js';
export declare class CertificateResponseDto {
    id: string;
    certificateCode: string;
    courseId: string;
    courseTitle: string;
    instructorName: string;
    studentName: string;
    issuedAt: string;
    qrCode: string;
    fileUrl: string | null;
    status: CertificateStatus;
}
export declare class CertificateVerifyResponseDto {
    certificateCode: string;
    status: CertificateStatus;
    isValid: boolean;
    issuedAt: string;
    studentName: string;
    courseTitle: string;
    instructorName: string;
}
