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
import { createConnection, type Connection, Types } from 'mongoose';
import { CouponsService } from './coupons.service.js';
import { CouponPageQueryDto } from './dto/coupon.dto.js';
import {
  CouponCampaign,
  CouponCampaignSchema,
  CampaignStatus,
  DiscountType,
} from './schemas/coupon-campaign.schema.js';
import { CouponCode, CouponCodeSchema } from './schemas/coupon-code.schema.js';
import {
  CouponRedemption,
  CouponRedemptionSchema,
} from './schemas/coupon-redemption.schema.js';
import { Course, CourseSchema } from '../courses/schemas/course.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Order, OrderSchema } from '../orders/schemas/order.schema.js';
import {
  PaymentTransaction,
  PaymentTransactionSchema,
} from '../orders/schemas/payment-transaction.schema.js';
import {
  Enrollment,
  EnrollmentSchema,
} from '../enrollments/schemas/enrollment.schema.js';
import { OrdersService } from '../orders/orders.service.js';
import { PayosService } from '../orders/payos.service.js';
import { EnrollmentsService } from '../enrollments/enrollments.service.js';
import { Role } from '../../common/constants/roles.enum.js';
import {
  CourseType,
  CourseStatus,
} from '../../common/constants/course.enum.js';
import { OrderStatus } from '../../common/constants/order.enum.js';

// Opt in: COUPON_DB_TESTS=1. Uses a new, isolated database, never the application DB.
describe.skipIf(process.env.COUPON_DB_TESTS !== '1')(
  'Coupons: real MongoDB constraints and checkout',
  () => {
    let connection: Connection;
    let coupons: CouponsService;
    let orders: OrdersService;
    const adminId = new Types.ObjectId().toString();
    const courseId = new Types.ObjectId().toString();
    const studentId = new Types.ObjectId().toString();
    const student = {
      userId: studentId,
      email: 'coupon-student@example.test',
      role: Role.STUDENT,
    };
    const context = {
      courseId,
      userId: studentId,
      baseAmount: 500000,
      onSale: true,
    };
    const expiry = () => new Date(Date.now() + 900000);
    const enrollments = {
      createEnrollmentForCompletedOrder: vi.fn().mockResolvedValue({}),
    };
    const payos = {
      createPaymentLink: vi.fn(),
      getPaymentLinkInfo: vi.fn().mockResolvedValue(null),
      cancelPaymentLink: vi.fn().mockResolvedValue(undefined),
      verifyWebhookSignature: vi.fn().mockReturnValue(true),
    };
    const dbName = `nextcode_coupon_test_${Date.now()}_${process.pid}`;
    const model = <T>(name: string) => connection.model<T>(name);

    beforeAll(async () => {
      try {
        process.loadEnvFile('.env');
      } catch {
        /* URI can be passed directly by CI. */
      }
      connection = await createConnection(
        process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/nextcode_db',
        { dbName, serverSelectionTimeoutMS: 5000 },
      ).asPromise();
      const campaigns = connection.model(
        CouponCampaign.name,
        CouponCampaignSchema,
      );
      const codes = connection.model(CouponCode.name, CouponCodeSchema);
      const redemptions = connection.model(
        CouponRedemption.name,
        CouponRedemptionSchema,
      );
      const courses = connection.model(Course.name, CourseSchema);
      const users = connection.model(User.name, UserSchema);
      const orderModel = connection.model(Order.name, OrderSchema);
      const transactions = connection.model(
        PaymentTransaction.name,
        PaymentTransactionSchema,
      );
      const enrollmentModel = connection.model(
        Enrollment.name,
        EnrollmentSchema,
      );
      coupons = new CouponsService(
        campaigns,
        codes,
        redemptions,
        courses,
        users,
      );
      await Promise.all(Object.values(connection.models).map((m) => m.init()));
      await coupons.onModuleInit();
      const config = {
        get: (key: string, fallback: unknown) =>
          ({
            NODE_ENV: 'test',
            PAYMENT_SIMULATION_ENABLED: 'true',
            CLIENT_ORIGIN: 'http://localhost:5173',
          })[key] ?? fallback,
      } as unknown as ConfigService;
      orders = new OrdersService(
        orderModel,
        transactions,
        courses,
        users,
        enrollmentModel,
        config,
        payos as unknown as PayosService,
        enrollments as unknown as EnrollmentsService,
        coupons,
      );
    }, 20000);

    beforeEach(async () => {
      await Promise.all(
        Object.values(connection.models).map((m) => m.deleteMany({}).exec()),
      );
      enrollments.createEnrollmentForCompletedOrder.mockClear();
      payos.createPaymentLink
        .mockReset()
        .mockImplementation(async ({ orderCode }) => ({
          paymentLinkId: `link-${orderCode}`,
          checkoutUrl: 'https://example.test/pay',
          qrCode: 'test-qr',
          qrImageUrl: '',
          bin: '970422',
          bankName: 'MB',
          accountNumber: '123',
          accountName: 'NEXTCODE',
          description: 'QA',
        }));
      await model<Course>(Course.name).collection.insertOne({
        _id: new Types.ObjectId(courseId),
        title: 'Khóa học Pro kiểm thử',
        description: 'Coupon integration',
        type: CourseType.PRO,
        status: CourseStatus.APPROVED,
        price: 600000,
        discountPrice: 500000,
        instructorId: new Types.ObjectId(adminId),
      });
      await model<User>(User.name).create({
        _id: studentId,
        fullName: 'Học viên kiểm thử',
        email: student.email,
        passwordHash: 'not-used',
        role: Role.STUDENT,
        status: 'ACTIVE',
      });
    });

    afterAll(async () => {
      orders?.onModuleDestroy();
      if (connection) {
        if (
          connection.name !== dbName ||
          !dbName.startsWith('nextcode_coupon_test_')
        )
          throw new Error('Refusing to clean a non-test database');
        await connection.dropDatabase();
        await connection.close();
      }
    });

    async function campaign(
      options: {
        perUserLimit?: number;
        usageLimit?: number;
        code?: string;
        discountValue?: number;
      } = {},
    ) {
      const program = await coupons.createCampaign(
        {
          name: 'Ưu đãi kiểm thử',
          discountType: DiscountType.PERCENT,
          discountValue: options.discountValue ?? 10,
          maxDiscountAmount: 100000,
          startsAt: new Date(Date.now() - 60000).toISOString(),
          endsAt: new Date(Date.now() + 86400000).toISOString(),
          status: CampaignStatus.ACTIVE,
          perUserLimit: options.perUserLimit ?? 1,
        },
        adminId,
      );
      const code = await coupons.createCode(
        program.id,
        {
          code: options.code ?? 'NEXTCODE10',
          usageLimit: options.usageLimit ?? 10,
          isPublic: true,
        },
        adminId,
      );
      return { program, code };
    }

    it('only one of 12 concurrent shoppers can reserve the last coupon slot', async () => {
      await campaign({ usageLimit: 1 });
      const results = await Promise.allSettled(
        Array.from({ length: 12 }, () =>
          coupons.reserve(
            'NEXTCODE10',
            { ...context, userId: new Types.ObjectId().toString() },
            new Types.ObjectId().toString(),
            expiry(),
          ),
        ),
      );
      expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(1);
    });

    it('enforces the user limit across two sibling codes under concurrency', async () => {
      const { program } = await campaign();
      await coupons.createCode(
        program.id,
        { code: 'SIBLING20', usageLimit: 10 },
        adminId,
      );
      const results = await Promise.allSettled(
        ['NEXTCODE10', 'SIBLING20'].map((code) =>
          coupons.reserve(
            code,
            context,
            new Types.ObjectId().toString(),
            expiry(),
          ),
        ),
      );
      expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(1);
    });

    it('reserves independently per code without an overall campaign quota', async () => {
      const { program } = await campaign({ usageLimit: 1, perUserLimit: 2 });
      await coupons.createCode(
        program.id,
        { code: 'SIBLING20', usageLimit: 1 },
        adminId,
      );
      await coupons.reserve(
        'NEXTCODE10',
        context,
        new Types.ObjectId().toString(),
        expiry(),
      );
      await coupons.reserve(
        'SIBLING20',
        context,
        new Types.ObjectId().toString(),
        expiry(),
      );
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(2);
    });

    it('keeps preview read-only, honors price caps, then reuses one pending order and reservation', async () => {
      await campaign({ usageLimit: 1 });
      const dto = { courseId, couponCode: ' nextcode10 ' };
      const preview = await orders.previewCheckout(studentId, dto);
      expect(preview.finalAmount).toBe(450000);
      expect(preview.availableCoupons[0]?.remainingUses).toBe(1);
      expect(await model(CouponRedemption.name).countDocuments()).toBe(0);
      const first = await orders.createOrder(studentId, dto);
      const next = await orders.createOrder(studentId, dto);
      expect(next.id).toBe(first.id);
      expect(await model(CouponRedemption.name).countDocuments()).toBe(1);
      expect((await orders.previewCheckout(studentId, dto)).finalAmount).toBe(
        450000,
      );
      const stored = await model<Order>(Order.name).findById(first.id).lean();
      expect(stored?.couponSnapshot?.discountValue).toBe(10);
    });

    it('a failed QR request returns the coupon slot and closes the saved order', async () => {
      await campaign({ usageLimit: 1 });
      payos.createPaymentLink.mockRejectedValueOnce(
        new Error('QR unavailable'),
      );
      await expect(
        orders.createOrder(studentId, { courseId, couponCode: 'NEXTCODE10' }),
      ).rejects.toThrow('QR unavailable');
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(0);
      expect(
        await model(Order.name).countDocuments({
          status: OrderStatus.CANCELLED,
        }),
      ).toBe(1);
      expect((await coupons.quote('NEXTCODE10', context)).discountAmount).toBe(
        50000,
      );
    });

    it('cancel and expiration return slots even without a student opening the order again', async () => {
      await campaign({ usageLimit: 1 });
      const first = await orders.createOrder(studentId, {
        courseId,
        couponCode: 'NEXTCODE10',
      });
      await orders.cancelOrder(first.id, student, {});
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(0);
      const second = await orders.createOrder(studentId, {
        courseId,
        couponCode: 'NEXTCODE10',
      });
      await model<Order>(Order.name).updateOne(
        { _id: second.id },
        { expiresAt: new Date(Date.now() - 1000) },
      );
      await orders.expirePendingOrders();
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(0);
      expect((await model<Order>(Order.name).findById(second.id))?.status).toBe(
        OrderStatus.EXPIRED,
      );
    });

    it('switching codes releases the old hold and reserves the new code', async () => {
      const { program } = await campaign({ usageLimit: 1 });
      await coupons.createCode(
        program.id,
        { code: 'SIBLING20', usageLimit: 1 },
        adminId,
      );
      const first = await orders.createOrder(studentId, {
        courseId,
        couponCode: 'NEXTCODE10',
      });
      const second = await orders.createOrder(studentId, {
        courseId,
        couponCode: 'SIBLING20',
      });
      expect(second.id).not.toBe(first.id);
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(1);
      expect((await model<Order>(Order.name).findById(first.id))?.status).toBe(
        OrderStatus.CANCELLED,
      );
    });

    it('duplicate payments use the slot once and cannot be released afterwards', async () => {
      const { program } = await campaign();
      const order = await orders.createOrder(studentId, {
        courseId,
        couponCode: 'NEXTCODE10',
      });
      const webhook = {
        data: {
          orderCode: order.payosOrderCode,
          amount: order.finalAmount,
          reference: 'REF-DUPLICATE',
          code: '00',
        },
        signature: 'mock-verified',
      };
      await Promise.all([
        orders.handlePayosWebhook(webhook),
        orders.handlePayosWebhook(webhook),
      ]);
      await coupons.release(order.id, 'duplicate cancellation');
      const redemption = await model<CouponRedemption>(
        CouponRedemption.name,
      ).findOne({ orderId: order.id });
      expect(redemption?.status).toBe('USED');
      expect(redemption?.usedAt).toBeInstanceOf(Date);
      expect(await model(PaymentTransaction.name).countDocuments()).toBe(1);
      expect((await model<Order>(Order.name).findById(order.id))?.status).toBe(
        OrderStatus.COMPLETED,
      );
      expect((await coupons.detail(program.id)).stats).toEqual({
        used: 1,
        reserved: 0,
        totalDiscount: 50000,
        totalRevenue: 450000,
      });
    });

    it('late payment after a returned hold is flagged for review without granting enrollment', async () => {
      await campaign({ usageLimit: 1 });
      const order = await orders.createOrder(studentId, {
        courseId,
        couponCode: 'NEXTCODE10',
      });
      await orders.cancelOrder(order.id, student, {});
      await orders.handlePayosWebhook({
        data: {
          orderCode: order.payosOrderCode,
          amount: order.finalAmount,
          reference: 'REF-LATE',
          code: '00',
        },
        signature: 'mock-verified',
      });
      const stored = await model<Order>(Order.name).findById(order.id);
      expect(stored?.paymentReviewReason).toBeTruthy();
      expect(stored?.status).not.toBe(OrderStatus.COMPLETED);
      expect(
        enrollments.createEnrollmentForCompletedOrder,
      ).not.toHaveBeenCalled();
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(0);
    });

    it('pausing blocks new use; an already reserved order retains its saved policy', async () => {
      const { program } = await campaign();
      const order = await orders.createOrder(studentId, {
        courseId,
        couponCode: 'NEXTCODE10',
      });
      await expect(
        coupons.updateCampaign(program.id, { discountValue: 90 }, adminId),
      ).rejects.toThrow('đã phát hành');
      await coupons.setCampaignStatus(
        program.id,
        CampaignStatus.PAUSED,
        adminId,
      );
      await expect(coupons.quote('NEXTCODE10', context)).rejects.toThrow(
        'tạm dừng',
      );
      await orders.simulateOrderPayment(order.id, student);
      expect(
        (await model<Order>(Order.name).findById(order.id))?.finalAmount,
      ).toBe(450000);
      expect(
        await model(CouponRedemption.name).countDocuments({ status: 'USED' }),
      ).toBe(1);
    });

    it('soft-deletes a used code without losing the order, recipient or redemption history', async () => {
      const { program, code } = await campaign();
      const order = await orders.createOrder(studentId, {
        courseId,
        couponCode: code.code,
      });
      await orders.simulateOrderPayment(order.id, student);
      const original = await model<Order>(Order.name).findById(order.id).lean();
      await coupons.deleteCode(code.id, adminId);
      const query = new CouponPageQueryDto();
      expect((await coupons.listCodes(program.id, query)).total).toBe(0);
      query.view = 'deleted';
      expect((await coupons.listCodes(program.id, query)).items[0]?.code).toBe(
        code.code,
      );
      expect(
        (await coupons.history(program.id, query)).items[0]?.couponId,
      ).toHaveProperty('code', code.code);
      expect(
        (await model<Order>(Order.name).findById(order.id).lean())
          ?.couponSnapshot,
      ).toEqual(original?.couponSnapshot);
      await expect(
        coupons.quote(code.code, {
          ...context,
          userId: new Types.ObjectId().toString(),
        }),
      ).rejects.toThrow('đã được xóa');
      await expect(
        coupons.createCode(
          program.id,
          { code: code.code, usageLimit: 1 },
          adminId,
        ),
      ).rejects.toThrow('đã tồn tại');
      expect((await coupons.restoreCode(code.id, adminId)).status).toBe(
        'DISABLED',
      );
      await expect(
        coupons.quote(code.code, {
          ...context,
          userId: new Types.ObjectId().toString(),
        }),
      ).rejects.toThrow('tạm dừng');
    });

    it('deleting a campaign blocks new use and generation but preserves an already reserved payment', async () => {
      const { program, code } = await campaign();
      const order = await orders.createOrder(studentId, {
        courseId,
        couponCode: code.code,
      });
      await coupons.deleteCampaign(program.id, adminId);
      expect(
        (await coupons.listCampaigns(new CouponPageQueryDto())).total,
      ).toBe(0);
      const deleted = new CouponPageQueryDto();
      deleted.view = 'deleted';
      expect((await coupons.listCampaigns(deleted)).items[0]?.id).toBe(
        program.id,
      );
      await expect(coupons.quote(code.code, context)).rejects.toThrow(
        'đã được xóa',
      );
      await expect(
        coupons.createCode(
          program.id,
          { code: 'NEW-ARCHIVED', usageLimit: 1 },
          adminId,
        ),
      ).rejects.toThrow('đã xóa');
      await expect(
        coupons.generateCodes(
          program.id,
          { prefix: 'NEW', quantity: 3 },
          adminId,
        ),
      ).rejects.toThrow();
      await expect(
        coupons.setCampaignStatus(program.id, CampaignStatus.ACTIVE, adminId),
      ).rejects.toThrow();
      await orders.simulateOrderPayment(order.id, student);
      expect((await model<Order>(Order.name).findById(order.id))?.status).toBe(
        OrderStatus.COMPLETED,
      );
      expect((await coupons.detail(program.id)).stats.used).toBe(1);
      expect((await coupons.restoreCampaign(program.id, adminId)).status).toBe(
        CampaignStatus.PAUSED,
      );
      expect(
        (await model<CouponCode>(CouponCode.name).findById(code.id))?.deletedAt,
      ).toBeNull();
    });

    it('keeps individually deleted children deleted when their parent is restored', async () => {
      const { program, code } = await campaign();
      await coupons.deleteCode(code.id, adminId);
      await coupons.deleteCampaign(program.id, adminId);
      await expect(coupons.restoreCode(code.id, adminId)).rejects.toThrow(
        'chương trình cha',
      );
      await coupons.restoreCampaign(program.id, adminId);
      expect(
        (await model<CouponCode>(CouponCode.name).findById(code.id))?.deletedAt,
      ).toBeInstanceOf(Date);
      const restored = await coupons.restoreCode(code.id, adminId);
      expect(restored.deletedAt).toBeNull();
      expect(restored.status).toBe('DISABLED');
      await coupons.deleteCode(code.id, adminId);
      const count = await model(CouponCode.name).countDocuments();
      await coupons.deleteCode(code.id, adminId);
      expect(await model(CouponCode.name).countDocuments()).toBe(count);
    });

    it('includes legacy documents with no deletion metadata and returns holds after a deleted code is canceled', async () => {
      const { program, code } = await campaign();
      await model<CouponCampaign>(CouponCampaign.name).collection.updateOne(
        { _id: new Types.ObjectId(program.id) },
        { $unset: { deletedAt: '', deletedBy: '' } },
      );
      await model<CouponCode>(CouponCode.name).collection.updateOne(
        { _id: new Types.ObjectId(code.id) },
        { $unset: { deletedAt: '', deletedBy: '' } },
      );
      expect(
        (await coupons.listCampaigns(new CouponPageQueryDto())).total,
      ).toBe(1);
      expect(
        (await coupons.listCodes(program.id, new CouponPageQueryDto())).total,
      ).toBe(1);
      const order = await orders.createOrder(studentId, {
        courseId,
        couponCode: code.code,
      });
      await coupons.deleteCode(code.id, adminId);
      await orders.cancelOrder(order.id, student, {});
      expect(
        await model(CouponRedemption.name).countDocuments({ active: true }),
      ).toBe(0);
      expect(
        (await coupons.history(program.id, new CouponPageQueryDto())).total,
      ).toBe(1);
    });

    it('validates dates, course scope, sale conditions, and recipient; hides private codes', async () => {
      const { program } = await campaign();
      await expect(
        coupons.createCode(
          program.id,
          {
            code: 'DATE-BAD',
            usageLimit: 1,
            endsAt: new Date(Date.now() + 10 * 86400000).toISOString(),
          },
          adminId,
        ),
      ).rejects.toThrow('Thời hạn');
      await coupons.createCode(
        program.id,
        { code: 'PRIVATE-CODE', usageLimit: 1 },
        adminId,
      );
      await coupons.createCode(
        program.id,
        { code: 'ASSIGNED-CODE', usageLimit: 1, assignedUserId: studentId },
        adminId,
      );
      expect((await coupons.available(context)).map((c) => c.code)).toEqual(
        expect.arrayContaining(['NEXTCODE10', 'ASSIGNED-CODE']),
      );
      expect(
        (await coupons.available(context)).map((c) => c.code),
      ).not.toContain('PRIVATE-CODE');
      await expect(
        coupons.quote('ASSIGNED-CODE', {
          ...context,
          userId: new Types.ObjectId().toString(),
        }),
      ).rejects.toThrow('không được cấp');
      // Simulate expired/limited stored policies to exercise runtime validation as well as DTO validation.
      await model<CouponCampaign>(CouponCampaign.name).updateOne(
        { _id: program.id },
        { allowOnSaleCourses: false },
      );
      await expect(coupons.quote('NEXTCODE10', context)).rejects.toThrow(
        'đang ưu đãi',
      );
      await model<CouponCampaign>(CouponCampaign.name).updateOne(
        { _id: program.id },
        {
          allowOnSaleCourses: true,
          applicableCourseIds: [new Types.ObjectId()],
        },
      );
      await expect(coupons.quote('NEXTCODE10', context)).rejects.toThrow(
        'khóa học này',
      );
      await model<CouponCampaign>(CouponCampaign.name).updateOne(
        { _id: program.id },
        { applicableCourseIds: [], endsAt: new Date(Date.now() - 1000) },
      );
      await expect(coupons.quote('NEXTCODE10', context)).rejects.toThrow(
        'hết hạn',
      );
    });
  },
);
