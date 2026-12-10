import { Model, Types } from 'mongoose';
import { Course } from '../courses/schemas/course.schema.js';
import { User } from '../users/schemas/user.schema.js';
import { CertificateResponseDto, CertificateVerifyResponseDto } from './dto/certificate-response.dto.js';
import { CertificateDocument } from './schemas/certificate.schema.js';
export declare class CertificatesService {
    private readonly certificateModel;
    private readonly courseModel;
    private readonly userModel;
    constructor(certificateModel: Model<CertificateDocument>, courseModel: Model<Course>, userModel: Model<User>);
    findByStudentAndCourse(studentId: string | Types.ObjectId, courseId: string | Types.ObjectId): Promise<CertificateDocument | null>;
    issueForEnrollment(studentId: string | Types.ObjectId, courseId: string | Types.ObjectId): Promise<CertificateResponseDto>;
    getMyCertificates(studentId: string): Promise<CertificateResponseDto[]>;
    verifyByCode(rawCode: string): Promise<CertificateVerifyResponseDto>;
    private serializeCertificate;
}
