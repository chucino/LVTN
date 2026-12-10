import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { CertificateStatus } from '../../common/constants/learning.enum.js';
import { CertificatesService } from './certificates.service.js';

describe('CertificatesService', () => {
  it('lưu bản chụp tên khóa học, giảng viên, học viên khi cấp chứng chỉ và giữ nguyên ngay cả khi khóa học bị xóa hoặc đổi tên', async () => {
    const studentId = new Types.ObjectId('6650c1f6f2f4f6e4c8bfe011');
    const instructorId = new Types.ObjectId('6650c1f6f2f4f6e4c8bfe012');
    const courseId = new Types.ObjectId('6650c1f6f2f4f6e4c8bfe013');

    let courseRecord: { _id: Types.ObjectId; title: string; instructorId: Types.ObjectId } | null =
      {
        _id: courseId,
        title: 'NestJS Nâng Cao',
        instructorId,
      };

    const certsStore: any[] = [];

    const certificateModel: any = {
      findOne: vi.fn((query: any) => ({
        exec: async () =>
          certsStore.find((c) => {
            if (query.certificateCode) {
              return c.certificateCode === query.certificateCode;
            }
            return (
              c.studentId.toString() === query.studentId.toString() &&
              c.courseId.toString() === query.courseId.toString()
            );
          }) ?? null,
      })),
      exists: vi.fn(() => ({ exec: async () => null })),
      create: vi.fn(async (payload: any) => {
        const doc = {
          _id: new Types.ObjectId(),
          ...payload,
          save: vi.fn().mockResolvedValue(undefined),
        };
        certsStore.push(doc);
        return doc;
      }),
      find: vi.fn(({ studentId: sId }) => ({
        sort: () => ({
          exec: async () =>
            certsStore.filter((c) => c.studentId.toString() === sId.toString()),
        }),
      })),
    };

    const courseModel: any = {
      findById: vi.fn(() => ({
        lean: () => ({
          exec: async () => courseRecord,
        }),
      })),
    };

    const userModel: any = {
      findById: vi.fn((id: Types.ObjectId) => ({
        lean: () => ({
          exec: async () => {
            if (id.toString() === studentId.toString()) {
              return { fullName: 'Công Chức' };
            }
            if (id.toString() === instructorId.toString()) {
              return { fullName: 'Nguyễn Văn B' };
            }
            return null;
          },
        }),
      })),
    };

    const service = new CertificatesService(
      certificateModel,
      courseModel,
      userModel,
    );

    const issued = await service.issueForEnrollment(studentId, courseId);
    expect(issued.courseTitle).toBe('NestJS Nâng Cao');
    expect(issued.instructorName).toBe('Nguyễn Văn B');
    expect(issued.studentName).toBe('Công Chức');
    expect(issued.status).toBe(CertificateStatus.VALID);

    // Giả lập khóa học bị xóa khỏi DB (courseModel.findById trả null)
    courseRecord = null;

    const verified = await service.verifyByCode(issued.certificateCode);
    expect(verified.isValid).toBe(true);
    expect(verified.courseTitle).toBe('NestJS Nâng Cao');
    expect(verified.instructorName).toBe('Nguyễn Văn B');
    expect(verified.studentName).toBe('Công Chức');

    const myCerts = await service.getMyCertificates(studentId.toString());
    expect(myCerts).toHaveLength(1);
    expect(myCerts[0]!.courseTitle).toBe('NestJS Nâng Cao');
    expect(myCerts[0]!.instructorName).toBe('Nguyễn Văn B');
  });
});
