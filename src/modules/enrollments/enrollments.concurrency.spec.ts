import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { createConnection, type Connection, Types } from 'mongoose';
import { EnrollmentsService } from './enrollments.service.js';
import {
  Enrollment,
  EnrollmentSchema,
} from './schemas/enrollment.schema.js';
import {
  LessonProgress,
  LessonProgressSchema,
} from './schemas/lesson-progress.schema.js';
import {
  QuizAttempt,
  QuizAttemptSchema,
} from './schemas/quiz-attempt.schema.js';
import { Course, CourseSchema } from '../courses/schemas/course.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Order, OrderSchema } from '../orders/schemas/order.schema.js';
import {
  PaymentTransaction,
  PaymentTransactionSchema,
} from '../orders/schemas/payment-transaction.schema.js';
import {
  RefreshToken,
  RefreshTokenSchema,
} from '../auth/schemas/refresh-token.schema.js';
import { Otp, OtpSchema } from '../auth/schemas/otp.schema.js';
import { OrdersService } from '../orders/orders.service.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from '../auth/auth.service.js';
import { Role } from '../../common/constants/roles.enum.js';
import { UserStatus } from '../../common/constants/user-status.enum.js';
import {
  CourseStatus,
  CourseType,
} from '../../common/constants/course.enum.js';
import { COURSE_LEVELS } from '../../common/constants/course-level.constant.js';
import { OrderStatus } from '../../common/constants/order.enum.js';
import { LessonStatus } from '../../common/constants/learning.enum.js';

describe('KT49 - Unit: cấp quyền học an toàn khi trùng khóa 11000', () => {
  it('xử lý idempotent khi enrollmentModel.create gặp lỗi duplicate key 11000 và insertMany gặp BulkWriteError 11000', async () => {
    const studentId = new Types.ObjectId();
    const courseId = new Types.ObjectId();
    const enrollmentId = new Types.ObjectId();
    const lesson1Id = new Types.ObjectId();
    const lesson2Id = new Types.ObjectId();

    const courseDoc = {
      _id: courseId,
      title: 'Khóa Pro thử đồng thời',
      type: CourseType.PRO,
      status: CourseStatus.APPROVED,
      chapters: [
        {
          _id: new Types.ObjectId(),
          title: 'Chương 1',
          order: 1,
          lessons: [
            { _id: lesson1Id, title: 'Bài 1', order: 1, duration: 120, quizQuestions: [] },
            { _id: lesson2Id, title: 'Bài 2', order: 2, duration: 180, quizQuestions: [] },
          ],
        },
      ],
    };

    const existingEnrollment = {
      _id: enrollmentId,
      studentId,
      courseId,
      progressPercent: 0,
      status: 'LEARNING',
      lastLessonId: lesson1Id,
      enrolledAt: new Date(),
      completedAt: null,
    };

    const courseQuery = {
      lean: vi.fn().mockReturnThis(),
      populate: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue(courseDoc),
    };
    const courseModel = {
      findOne: vi.fn().mockReturnValue(courseQuery),
      findById: vi.fn().mockReturnValue(courseQuery),
    };

    let findCount = 0;
    const enrollmentModel = {
      findOne: vi.fn().mockImplementation(() => ({
        exec: vi.fn().mockImplementation(async () => {
          findCount += 1;
          return findCount === 1 ? null : existingEnrollment;
        }),
      })),
      create: vi.fn().mockRejectedValue({ code: 11000 }),
    };

    const progressDocs = [
      { enrollmentId, lessonId: lesson1Id, status: LessonStatus.UNLOCKED, watchedSeconds: 0, lastPositionSec: 0, watchedFully: false, quizPassed: false },
      { enrollmentId, lessonId: lesson2Id, status: LessonStatus.LOCKED, watchedSeconds: 0, lastPositionSec: 0, watchedFully: false, quizPassed: false },
    ];

    let progressFindCount = 0;
    const lessonProgressModel = {
      find: vi.fn().mockImplementation(() => ({
        exec: vi.fn().mockImplementation(async () => {
          progressFindCount += 1;
          return progressFindCount === 1 ? [] : progressDocs;
        }),
      })),
      insertMany: vi.fn().mockRejectedValue({
        writeErrors: [{ code: 11000 }, { code: 11000 }],
      }),
    };

    const service = new EnrollmentsService(
      enrollmentModel as never,
      lessonProgressModel as never,
      {} as never,
      courseModel as never,
      {} as never,
      {} as never,
    );

    const overview = await service.createEnrollmentForCompletedOrder(
      studentId.toString(),
      courseId.toString(),
    );

    expect(overview.courseId).toBe(courseId.toString());
    expect(overview.chapters[0]!.lessons).toHaveLength(2);
    expect(overview.chapters[0]!.lessons[0]!.status).toBe(LessonStatus.UNLOCKED);
    expect(overview.chapters[0]!.lessons[1]!.status).toBe(LessonStatus.LOCKED);
  });
});

// Real MongoDB integration verification for KT49 & KT75 (opt-in via COUPON_DB_TESTS=1)
describe.skipIf(process.env.COUPON_DB_TESTS !== '1')(
  'KT49 & KT75 - Kiểm thử tích hợp trên MongoDB cục bộ cách ly',
  () => {
    let connection: Connection;
    let ordersService: OrdersService;
    let enrollmentsService: EnrollmentsService;
    let usersService: UsersService;
    let authService: AuthService;
    const dbName = `nextcode_kt49_kt75_test_${Date.now()}_${process.pid}`;

    beforeAll(async () => {
      try {
        process.loadEnvFile('.env');
      } catch {
        // Ignore if .env is absent
      }
      connection = await createConnection(
        process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/nextcode_db',
        { dbName, serverSelectionTimeoutMS: 5000 },
      ).asPromise();

      const enrollmentModel = connection.model(Enrollment.name, EnrollmentSchema);
      const lessonProgressModel = connection.model(
        LessonProgress.name,
        LessonProgressSchema,
      );
      const quizAttemptModel = connection.model(QuizAttempt.name, QuizAttemptSchema);
      const courseModel = connection.model(Course.name, CourseSchema);
      const userModel = connection.model(User.name, UserSchema);
      const orderModel = connection.model(Order.name, OrderSchema);
      const txModel = connection.model(
        PaymentTransaction.name,
        PaymentTransactionSchema,
      );
      const refreshTokenModel = connection.model(
        RefreshToken.name,
        RefreshTokenSchema,
      );
      const otpModel = connection.model(Otp.name, OtpSchema);

      await Promise.all([
        enrollmentModel.syncIndexes(),
        lessonProgressModel.syncIndexes(),
        orderModel.syncIndexes(),
        txModel.syncIndexes(),
        refreshTokenModel.syncIndexes(),
        userModel.syncIndexes(),
      ]);

      const certificatesMock = {
        issueCertificateForCompletedCourse: vi.fn().mockResolvedValue(null),
      };
      enrollmentsService = new EnrollmentsService(
        enrollmentModel as never,
        lessonProgressModel as never,
        quizAttemptModel as never,
        courseModel as never,
        userModel as never,
        certificatesMock as never,
      );

      const payosMock = {
        createPaymentLink: vi.fn(),
        getPaymentLinkInfo: vi.fn().mockResolvedValue(null),
        cancelPaymentLink: vi.fn().mockResolvedValue(undefined),
        verifyWebhookSignature: vi.fn().mockReturnValue(true),
      };
      const couponsMock = {
        consume: vi.fn().mockResolvedValue(true),
        release: vi.fn().mockResolvedValue(undefined),
      };
      const configMock = new ConfigService({
        JWT_ACCESS_SECRET: 'kt75_test_access_secret_32_chars_min',
        JWT_ACCESS_EXPIRES_IN: '15m',
        JWT_REFRESH_EXPIRES_IN: '7d',
      });

      ordersService = new OrdersService(
        orderModel as never,
        txModel as never,
        courseModel as never,
        userModel as never,
        enrollmentModel as never,
        configMock,
        payosMock as never,
        enrollmentsService,
        couponsMock as never,
      );

      usersService = new UsersService(
        userModel as never,
        {} as never,
        refreshTokenModel as never,
      );

      authService = new AuthService(
        usersService,
        {} as never,
        new JwtService({}),
        configMock,
        otpModel as never,
        refreshTokenModel as never,
      );
    });

    beforeEach(async () => {
      await Promise.all([
        connection.collection('enrollments').deleteMany({}),
        connection.collection('lesson_progresses').deleteMany({}),
        connection.collection('orders').deleteMany({}),
        connection.collection('payment_transactions').deleteMany({}),
        connection.collection('courses').deleteMany({}),
        connection.collection('users').deleteMany({}),
        connection.collection('refresh_tokens').deleteMany({}),
      ]);
    });

    afterAll(async () => {
      if (connection) {
        expect(connection.name).toBe(dbName);
        expect(dbName.startsWith('nextcode_kt49_kt75_test_')).toBe(true);
        await connection.dropDatabase();
        await connection.close();
      }
    });

    it('KT49: 8 lượt liên tiếp gửi đồng thời 2 webhook payOS cùng reference với EnrollmentsService thật đều hoàn tất an toàn, không lỗi trùng', async () => {
      const instructorId = new Types.ObjectId();

      for (let round = 1; round <= 8; round += 1) {
        const studentId = new Types.ObjectId();
        const courseId = new Types.ObjectId();
        const lesson1Id = new Types.ObjectId();
        const lesson2Id = new Types.ObjectId();
        const payosOrderCode = 900000000 + round;
        const ref = `MBVCB.CONCURRENT.${round}`;

        await connection.model(Course.name).create({
          _id: courseId,
          title: `Khóa Pro Đồng Thời #${round}`,
          slug: `khoa-pro-dong-thoi-${round}-${Date.now()}`,
          description: 'Mô tả khóa Pro',
          instructorId,
          type: CourseType.PRO,
          level: COURSE_LEVELS[0],
          status: CourseStatus.APPROVED,
          price: 500000,
          discountPrice: 500000,
          chapters: [
            {
              _id: new Types.ObjectId(),
              title: 'Chương 1',
              order: 1,
              lessons: [
                { _id: lesson1Id, title: 'Bài 1', order: 1, duration: 300, quizQuestions: [] },
                { _id: lesson2Id, title: 'Bài 2', order: 2, duration: 300, quizQuestions: [] },
              ],
            },
          ],
        });

        await connection.model(Order.name).create({
          orderCode: `DHCONC${round}`,
          payosOrderCode,
          studentId,
          courseId,
          originalPrice: 500000,
          discountPrice: 500000,
          discountAmount: 0,
          finalAmount: 500000,
          status: OrderStatus.PENDING,
          expiresAt: new Date(Date.now() + 900000),
        });

        const payload = {
          code: '00',
          desc: 'success',
          success: true,
          signature: 'mock-valid-signature',
          data: {
            orderCode: payosOrderCode,
            amount: 500000,
            reference: ref,
            code: '00',
            desc: 'success',
            transactionDateTime: new Date().toISOString(),
          },
        };

        const settled = await Promise.allSettled([
          ordersService.handlePayosWebhook(payload),
          ordersService.handlePayosWebhook(payload),
        ]);

        const reasons = settled.map((r) =>
          r.status === 'rejected' ? String(r.reason) : 'ok',
        );
        expect(reasons).toEqual(['ok', 'ok']);

        const enrollmentCount = await connection
          .collection('enrollments')
          .countDocuments({ studentId, courseId });
        const txCount = await connection
          .collection('payment_transactions')
          .countDocuments({ reference: ref });
        const enrollmentDoc = await connection
          .collection('enrollments')
          .findOne({ studentId, courseId });
        const progressDocs = await connection
          .collection('lesson_progresses')
          .find({ enrollmentId: enrollmentDoc!._id })
          .toArray();

        expect(enrollmentCount).toBe(1);
        expect(txCount).toBe(1);
        expect(progressDocs).toHaveLength(2);
      }
    });

    it('KT75: đổi mật khẩu thu hồi cả hai phiên đăng nhập trên thiết bị 1 và thiết bị 2, không cho làm mới phiên cũ', async () => {
      const email = 'kt75-user@example.test';
      const oldPassword = 'OldPassword123!';
      const newPassword = 'NewPassword456!';

      const user = await connection.model(User.name).create({
        fullName: 'Học viên KT75',
        email,
        passwordHash: await argon2.hash(oldPassword),
        role: Role.STUDENT,
        status: UserStatus.ACTIVE,
      });

      // Đăng nhập 2 phiên độc lập (máy tính & điện thoại)
      const session1 = await authService.login({ email, password: oldPassword });
      const session2 = await authService.login({ email, password: oldPassword });

      // Đổi mật khẩu trên phiên 1
      await usersService.changePassword(String(user._id), {
        currentPassword: oldPassword,
        newPassword,
        confirmPassword: newPassword,
      });

      // Cả hai refresh token cũ đều phải bị từ chối khi làm mới phiên
      await expect(
        authService.refresh(session1.refreshToken),
      ).rejects.toThrow(UnauthorizedException);
      await expect(
        authService.refresh(session2.refreshToken),
      ).rejects.toThrow(UnauthorizedException);

      // Mật khẩu cũ không đăng nhập được nữa, mật khẩu mới đăng nhập thành công
      await expect(
        authService.login({ email, password: oldPassword }),
      ).rejects.toThrow(UnauthorizedException);
      const newSession = await authService.login({
        email,
        password: newPassword,
      });
      expect(newSession.accessToken).toBeTruthy();
      expect(newSession.refreshToken).toBeTruthy();
    });
  },
);
