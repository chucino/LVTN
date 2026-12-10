var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { randomBytes } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CertificateStatus } from '../../common/constants/learning.enum.js';
import { Course } from '../courses/schemas/course.schema.js';
import { User } from '../users/schemas/user.schema.js';
import { Certificate, } from './schemas/certificate.schema.js';
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function generateCertificateCode(year = new Date().getFullYear()) {
    const bytes = randomBytes(8);
    let suffix = '';
    for (let i = 0; i < 8; i += 1) {
        suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    return `NC-${year}-${suffix}`;
}
let CertificatesService = class CertificatesService {
    certificateModel;
    courseModel;
    userModel;
    constructor(certificateModel, courseModel, userModel) {
        this.certificateModel = certificateModel;
        this.courseModel = courseModel;
        this.userModel = userModel;
    }
    async findByStudentAndCourse(studentId, courseId) {
        return this.certificateModel
            .findOne({
            studentId: new Types.ObjectId(studentId.toString()),
            courseId: new Types.ObjectId(courseId.toString()),
        })
            .exec();
    }
    async issueForEnrollment(studentId, courseId) {
        const studentObjectId = new Types.ObjectId(studentId.toString());
        const courseObjectId = new Types.ObjectId(courseId.toString());
        const existing = await this.certificateModel
            .findOne({
            studentId: studentObjectId,
            courseId: courseObjectId,
        })
            .exec();
        if (existing) {
            return this.serializeCertificate(existing);
        }
        let certificateCode = generateCertificateCode();
        for (let attempt = 0; attempt < 5; attempt += 1) {
            const collision = await this.certificateModel
                .exists({ certificateCode })
                .exec();
            if (!collision)
                break;
            certificateCode = generateCertificateCode();
        }
        const created = await this.certificateModel.create({
            certificateCode,
            studentId: studentObjectId,
            courseId: courseObjectId,
            issuedAt: new Date(),
            qrCode: `/certificates/verify/${certificateCode}`,
            fileUrl: null,
            status: CertificateStatus.VALID,
        });
        return this.serializeCertificate(created);
    }
    async getMyCertificates(studentId) {
        const certificates = await this.certificateModel
            .find({ studentId: new Types.ObjectId(studentId) })
            .sort({ issuedAt: -1, _id: -1 })
            .exec();
        return Promise.all(certificates.map((cert) => this.serializeCertificate(cert)));
    }
    async verifyByCode(rawCode) {
        const certificateCode = rawCode.trim().toUpperCase();
        const cert = await this.certificateModel
            .findOne({ certificateCode })
            .exec();
        if (!cert) {
            throw new NotFoundException('Không tìm thấy chứng chỉ với mã số này');
        }
        const dto = await this.serializeCertificate(cert);
        return {
            certificateCode: dto.certificateCode,
            status: dto.status,
            isValid: dto.status === CertificateStatus.VALID,
            issuedAt: dto.issuedAt,
            studentName: dto.studentName,
            courseTitle: dto.courseTitle,
            instructorName: dto.instructorName,
        };
    }
    async serializeCertificate(cert) {
        const [student, course] = await Promise.all([
            this.userModel
                .findById(cert.studentId, { fullName: 1 })
                .lean()
                .exec(),
            this.courseModel
                .findById(cert.courseId, { title: 1, instructorId: 1 })
                .lean()
                .exec(),
        ]);
        const instructor = course?.instructorId
            ? await this.userModel
                .findById(course.instructorId, { fullName: 1 })
                .lean()
                .exec()
            : null;
        return {
            id: cert._id.toString(),
            certificateCode: cert.certificateCode,
            courseId: cert.courseId.toString(),
            courseTitle: course?.title ?? 'Khóa học NextCode',
            instructorName: instructor?.fullName ?? 'Giảng viên NextCode',
            studentName: student?.fullName ?? 'Học viên NextCode',
            issuedAt: cert.issuedAt.toISOString(),
            qrCode: cert.qrCode,
            fileUrl: cert.fileUrl ?? null,
            status: cert.status,
        };
    }
};
CertificatesService = __decorate([
    Injectable(),
    __param(0, InjectModel(Certificate.name)),
    __param(1, InjectModel(Course.name)),
    __param(2, InjectModel(User.name)),
    __metadata("design:paramtypes", [Model,
        Model,
        Model])
], CertificatesService);
export { CertificatesService };
//# sourceMappingURL=certificates.service.js.map