import { randomBytes } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CertificateStatus } from '../../common/constants/learning.enum.js';
import { Course } from '../courses/schemas/course.schema.js';
import { User } from '../users/schemas/user.schema.js';
import {
  CertificateResponseDto,
  CertificateVerifyResponseDto,
} from './dto/certificate-response.dto.js';
import {
  Certificate,
  CertificateDocument,
} from './schemas/certificate.schema.js';

const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function generateCertificateCode(year = new Date().getFullYear()): string {
  const bytes = randomBytes(8);
  let suffix = '';
  for (let i = 0; i < 8; i += 1) {
    suffix += CODE_ALPHABET[bytes[i]! % CODE_ALPHABET.length];
  }
  return `NC-${year}-${suffix}`;
}

@Injectable()
export class CertificatesService {
  constructor(
    @InjectModel(Certificate.name)
    private readonly certificateModel: Model<CertificateDocument>,
    @InjectModel(Course.name)
    private readonly courseModel: Model<Course>,
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  async findByStudentAndCourse(
    studentId: string | Types.ObjectId,
    courseId: string | Types.ObjectId,
  ): Promise<CertificateDocument | null> {
    return this.certificateModel
      .findOne({
        studentId: new Types.ObjectId(studentId.toString()),
        courseId: new Types.ObjectId(courseId.toString()),
      })
      .exec();
  }

  async issueForEnrollment(
    studentId: string | Types.ObjectId,
    courseId: string | Types.ObjectId,
  ): Promise<CertificateResponseDto> {
    const studentObjectId = new Types.ObjectId(studentId.toString());
    const courseObjectId = new Types.ObjectId(courseId.toString());

    const existing = await this.certificateModel
      .findOne({
        studentId: studentObjectId,
        courseId: courseObjectId,
      })
      .exec();

    if (existing) {
      if (
        !existing.courseTitle ||
        !existing.instructorName ||
        !existing.studentName
      ) {
        const snapshot = await this.resolveCertificateSnapshot(
          studentObjectId,
          courseObjectId,
        );
        let updated = false;
        if (!existing.courseTitle && snapshot.courseTitle) {
          existing.courseTitle = snapshot.courseTitle;
          updated = true;
        }
        if (!existing.instructorName && snapshot.instructorName) {
          existing.instructorName = snapshot.instructorName;
          updated = true;
        }
        if (!existing.studentName && snapshot.studentName) {
          existing.studentName = snapshot.studentName;
          updated = true;
        }
        if (updated) {
          await existing.save();
        }
      }
      return this.serializeCertificate(existing);
    }

    const snapshot = await this.resolveCertificateSnapshot(
      studentObjectId,
      courseObjectId,
    );

    let certificateCode = generateCertificateCode();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const collision = await this.certificateModel
        .exists({ certificateCode })
        .exec();
      if (!collision) break;
      certificateCode = generateCertificateCode();
    }

    const created = await this.certificateModel.create({
      certificateCode,
      studentId: studentObjectId,
      courseId: courseObjectId,
      courseTitle: snapshot.courseTitle,
      instructorName: snapshot.instructorName,
      studentName: snapshot.studentName,
      issuedAt: new Date(),
      qrCode: `/certificates/verify/${certificateCode}`,
      fileUrl: null,
      status: CertificateStatus.VALID,
    });

    return this.serializeCertificate(created);
  }

  async getMyCertificates(studentId: string): Promise<CertificateResponseDto[]> {
    const certificates = await this.certificateModel
      .find({ studentId: new Types.ObjectId(studentId) })
      .sort({ issuedAt: -1, _id: -1 })
      .exec();

    return Promise.all(
      certificates.map((cert) => this.serializeCertificate(cert)),
    );
  }

  async verifyByCode(rawCode: string): Promise<CertificateVerifyResponseDto> {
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

  private async resolveCertificateSnapshot(
    studentId: Types.ObjectId,
    courseId: Types.ObjectId,
  ): Promise<{
    courseTitle: string | null;
    instructorName: string | null;
    studentName: string | null;
  }> {
    const [student, course] = await Promise.all([
      this.userModel
        .findById(studentId, { fullName: 1 })
        .lean()
        .exec(),
      this.courseModel
        .findById(courseId, { title: 1, instructorId: 1 })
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
      courseTitle: course?.title?.trim() || null,
      instructorName: instructor?.fullName?.trim() || null,
      studentName: student?.fullName?.trim() || null,
    };
  }

  private async serializeCertificate(
    cert: CertificateDocument,
  ): Promise<CertificateResponseDto> {
    const hasFullSnapshot = Boolean(
      cert.courseTitle && cert.instructorName && cert.studentName,
    );

    const fallbackSnapshot = hasFullSnapshot
      ? null
      : await this.resolveCertificateSnapshot(cert.studentId, cert.courseId);

    return {
      id: cert._id.toString(),
      certificateCode: cert.certificateCode,
      courseId: cert.courseId.toString(),
      courseTitle:
        cert.courseTitle || fallbackSnapshot?.courseTitle || 'Khóa học NextCode',
      instructorName:
        cert.instructorName ||
        fallbackSnapshot?.instructorName ||
        'Giảng viên NextCode',
      studentName:
        cert.studentName ||
        fallbackSnapshot?.studentName ||
        'Học viên NextCode',
      issuedAt: cert.issuedAt.toISOString(),
      qrCode: cert.qrCode,
      fileUrl: cert.fileUrl ?? null,
      status: cert.status,
    };
  }
}

