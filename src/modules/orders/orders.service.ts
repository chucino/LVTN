import { randomBytes, randomInt } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  CourseStatus,
  CourseType,
} from '../../common/constants/course.enum.js';
import {
  OrderStatus,
  PaymentMethod,
} from '../../common/constants/order.enum.js';
import { Role } from '../../common/constants/roles.enum.js';
import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Course } from '../courses/schemas/course.schema.js';
import { EnrollmentsService } from '../enrollments/enrollments.service.js';
import {
  Enrollment,
  EnrollmentDocument,
} from '../enrollments/schemas/enrollment.schema.js';
import { User } from '../users/schemas/user.schema.js';
import {
  AvailableCouponItemDto,
  CancelOrderDto,
  CouponPreviewResponseDto,
  CreateOrderDto,
  ManageOrdersQueryDto,
  ManageOrdersResponseDto,
  MyOrdersQueryDto,
  MyOrdersResponseDto,
  MyOrderHistoryQueryDto,
  MyOrderHistoryResponseDto,
  OrderDetailResponseDto,
  PayosWebhookPayloadDto,
  ValidateCouponDto,
} from './dto/order.dto.js';
import {
  CouponsService,
  type CouponQuote,
} from '../coupons/coupons.service.js';
import { PayosService } from './payos.service.js';
import { Order, OrderDocument } from './schemas/order.schema.js';
import {
  PaymentTransaction,
  PaymentTransactionDocument,
} from './schemas/payment-transaction.schema.js';

const ORDER_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const MIN_PAYOS_AMOUNT_VND = 2000;

function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

function generateOrderCode(): string {
  const bytes = randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += ORDER_CODE_ALPHABET[bytes[i]! % ORDER_CODE_ALPHABET.length];
  }
  return `DH${suffix}`;
}

function generatePayosOrderCode(): number {
  const timePart = Date.now().toString().slice(-9);
  const randPart = randomInt(100, 999).toString();
  return Number(`${timePart}${randPart}`);
}

@Injectable()
export class OrdersService implements OnModuleInit, OnModuleDestroy {
  private expiryTimer?: ReturnType<typeof setInterval>;
  private expiryRunning = false;
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
    @InjectModel(PaymentTransaction.name)
    private readonly transactionModel: Model<PaymentTransactionDocument>,
    @InjectModel(Course.name)
    private readonly courseModel: Model<Course>,
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
    @InjectModel(Enrollment.name)
    private readonly enrollmentModel: Model<EnrollmentDocument>,
    private readonly configService: ConfigService,
    private readonly payosService: PayosService,
    private readonly enrollmentsService: EnrollmentsService,
    private readonly couponsService: CouponsService,
  ) {}

  onModuleInit() {
    this.expiryTimer = setInterval(
      () =>
        void this.expirePendingOrders().catch((error) =>
          this.logger.error('Không đồng bộ được đơn quá hạn', error),
        ),
      60000,
    );
    this.expiryTimer.unref();
  }

  onModuleDestroy() {
    if (this.expiryTimer) clearInterval(this.expiryTimer);
  }

  async expirePendingOrders() {
    if (this.expiryRunning) return;
    this.expiryRunning = true;
    try {
      const orders = await this.orderModel
        .find({ status: OrderStatus.PENDING, expiresAt: { $lte: new Date() } })
        .sort({ expiresAt: 1 })
        .limit(100)
        .exec();
      for (const order of orders) {
        try {
          await this.syncOrderWithPayosInternal(order);
          if (
            order.status === OrderStatus.PENDING &&
            !order.paymentReviewReason
          )
            await this.closePendingOrder(
              order,
              OrderStatus.EXPIRED,
              'Hết thời gian chờ thanh toán',
            );
        } catch (error) {
          this.logger.warn(
            `Chưa thể xử lý đơn quá hạn ${order.orderCode}: ${String(error)}`,
          );
        }
      }
      // Recover a crash between closing an order and releasing its reservation.
      for (const reservation of await this.couponsService.expiredReservations()) {
        const order = await this.orderModel
          .findById(reservation.orderId)
          .exec();
        if (
          !order ||
          order.status === OrderStatus.CANCELLED ||
          order.status === OrderStatus.EXPIRED
        ) {
          await this.couponsService.release(
            String(reservation.orderId),
            'Đối soát lượt giữ của đơn đã đóng',
          );
        } else if (order.status === OrderStatus.COMPLETED) {
          await this.couponsService.consume(String(order._id));
        }
      }
    } finally {
      this.expiryRunning = false;
    }
  }

  private async closePendingOrder(
    order: OrderDocument,
    status: OrderStatus.CANCELLED | OrderStatus.EXPIRED,
    reason: string,
  ) {
    const closed = await this.orderModel
      .findOneAndUpdate(
        { _id: order._id, status: OrderStatus.PENDING },
        { $set: { status, cancelledAt: new Date(), cancelReason: reason } },
        { returnDocument: 'after' },
      )
      .exec();
    if (closed) {
      Object.assign(order, {
        status: closed.status,
        cancelledAt: closed.cancelledAt,
        cancelReason: closed.cancelReason,
      });
      if (closed.couponId)
        await this.couponsService.release(String(closed._id), reason);
    }
  }

  isSimulationEnabled(): boolean {
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    if (nodeEnv === 'production') {
      return false;
    }
    const raw = this.configService
      .get<string>('PAYMENT_SIMULATION_ENABLED', 'true')
      .toLowerCase()
      .trim();
    return raw === 'true' || raw === '1';
  }

  private getOrderExpireMinutes(): number {
    const minutes = Number(
      this.configService.get<string | number>('ORDER_EXPIRE_MINUTES', 15),
    );
    return Number.isFinite(minutes) && minutes >= 5 ? minutes : 15;
  }

  private getPrimaryClientOrigin(): string {
    const raw = this.configService.get<string>(
      'CLIENT_ORIGIN',
      'http://localhost:5173',
    );
    const first = raw
      .split(',')
      .map((item) => item.trim())
      .find(Boolean);
    return (first ?? 'http://localhost:5173').replace(/\/+$/, '');
  }

  private async computePriceAndCoupon(
    course: Course,
    rawCouponCode: string | null | undefined,
    studentId: string,
    excludeOrderId?: string,
  ) {
    const originalPrice = Math.max(0, Math.round(course.price ?? 0));
    const courseDiscountPrice =
      course.discountPrice !== null &&
      course.discountPrice !== undefined &&
      course.discountPrice >= 0 &&
      course.discountPrice < originalPrice
        ? Math.round(course.discountPrice)
        : null;

    const baseAmount = Math.max(
      MIN_PAYOS_AMOUNT_VND,
      courseDiscountPrice ?? originalPrice,
    );

    const normalizedCode = rawCouponCode?.trim().toUpperCase() || '';
    if (!normalizedCode) {
      return {
        originalPrice,
        courseDiscountPrice,
        baseAmount,
        couponCode: null,
        coupon: null as CouponQuote | null,
        discountAmount: 0,
        finalAmount: baseAmount,
        validCoupon: true,
        message: 'Chưa áp dụng mã giảm giá',
      };
    }

    // A test-only price override remains separate from commercial database coupons.
    if (normalizedCode === 'TEST2K' && this.isSimulationEnabled()) {
      return {
        originalPrice,
        courseDiscountPrice,
        baseAmount,
        couponCode: 'TEST2K',
        coupon: null as CouponQuote | null,
        discountAmount: Math.max(0, baseAmount - MIN_PAYOS_AMOUNT_VND),
        finalAmount: MIN_PAYOS_AMOUNT_VND,
        validCoupon: true,
        message: 'Đã áp dụng mức thanh toán kiểm thử 2.000đ',
      };
    }
    const coupon = await this.couponsService.quote(normalizedCode, {
      courseId: String((course as Course & { _id: Types.ObjectId })._id),
      userId: studentId,
      baseAmount,
      onSale: courseDiscountPrice !== null,
      excludeOrderId,
    });
    return {
      originalPrice,
      courseDiscountPrice,
      baseAmount,
      couponCode: coupon.code,
      coupon,
      discountAmount: coupon.discountAmount,
      finalAmount: baseAmount - coupon.discountAmount,
      validCoupon: true,
      message: `Đã áp dụng mã ${coupon.code}: giảm ${coupon.discountAmount.toLocaleString('vi-VN')}đ`,
    };
  }

  async previewCheckout(
    studentId: string,
    dto: ValidateCouponDto,
  ): Promise<CouponPreviewResponseDto> {
    if (!isValidObjectId(dto.courseId)) {
      throw new NotFoundException('Không tìm thấy khóa học');
    }

    const course = await this.courseModel
      .findOne({
        _id: new Types.ObjectId(dto.courseId),
        status: CourseStatus.APPROVED,
      })
      .lean()
      .exec();

    if (!course) {
      throw new NotFoundException(
        'Không tìm thấy khóa học hoặc khóa học chưa được xuất bản',
      );
    }

    if (course.type !== CourseType.PRO) {
      throw new BadRequestException(
        'Khóa học miễn phí không cần tạo đơn thanh toán',
      );
    }

    const existingEnrollment = await this.enrollmentModel
      .exists({
        studentId: new Types.ObjectId(studentId),
        courseId: new Types.ObjectId(dto.courseId),
      })
      .exec();

    if (existingEnrollment) {
      throw new ConflictException('Bạn đã đăng ký khóa học này trước đó');
    }

    const ownPending = dto.couponCode
      ? await this.orderModel
          .findOne({
            studentId: new Types.ObjectId(studentId),
            courseId: course._id,
            couponCode: dto.couponCode.trim().toUpperCase(),
            status: OrderStatus.PENDING,
            expiresAt: { $gt: new Date() },
            couponId: { $ne: null },
          })
          .lean()
          .exec()
      : null;
    const pricing = await this.computePriceAndCoupon(
      course,
      dto.couponCode,
      studentId,
      ownPending ? String(ownPending._id) : undefined,
    );
    const availableCoupons: AvailableCouponItemDto[] =
      await this.couponsService.available({
        courseId: dto.courseId,
        userId: studentId,
        baseAmount: pricing.baseAmount,
        onSale: pricing.courseDiscountPrice !== null,
        excludeOrderId: ownPending ? String(ownPending._id) : undefined,
      });

    return {
      valid: pricing.validCoupon,
      couponCode: pricing.couponCode,
      message: pricing.message,
      originalPrice: pricing.originalPrice,
      courseDiscountPrice: pricing.courseDiscountPrice,
      baseAmount: pricing.baseAmount,
      discountAmount: pricing.discountAmount,
      finalAmount: pricing.finalAmount,
      availableCoupons,
    };
  }

  async createOrder(
    studentId: string,
    dto: CreateOrderDto,
  ): Promise<OrderDetailResponseDto> {
    if (!isValidObjectId(dto.courseId)) {
      throw new NotFoundException('Không tìm thấy khóa học');
    }

    const courseObjectId = new Types.ObjectId(dto.courseId);
    const studentObjectId = new Types.ObjectId(studentId);

    const course = await this.courseModel
      .findOne({
        _id: courseObjectId,
        status: CourseStatus.APPROVED,
      })
      .lean()
      .exec();

    if (!course) {
      throw new NotFoundException(
        'Không tìm thấy khóa học hoặc khóa học chưa được xuất bản',
      );
    }

    if (course.type !== CourseType.PRO) {
      throw new BadRequestException(
        'Khóa học miễn phí không cần thanh toán. Bạn có thể đăng ký học trực tiếp.',
      );
    }

    const existingEnrollment = await this.enrollmentModel
      .exists({
        studentId: studentObjectId,
        courseId: courseObjectId,
      })
      .exec();

    if (existingEnrollment) {
      throw new ConflictException('Bạn đã sở hữu khóa học này');
    }

    // Kiểm tra các đơn PENDING hiện có của học viên cho khóa học này
    const pendingOrders = await this.orderModel
      .find({
        studentId: studentObjectId,
        courseId: courseObjectId,
        status: OrderStatus.PENDING,
      })
      .sort({ createdAt: -1 })
      .exec();

    const now = new Date();
    for (const pending of pendingOrders) {
      await this.syncOrderWithPayosInternal(pending);
      if (pending.status === OrderStatus.COMPLETED) {
        return this.serializeOrder(pending);
      }

      if (pending.expiresAt <= now) {
        await this.closePendingOrder(
          pending,
          OrderStatus.EXPIRED,
          'Đơn hàng hết thời gian chờ thanh toán',
        );
        continue;
      }

      const sameCoupon =
        (pending.couponCode ?? null) ===
        (dto.couponCode?.trim().toUpperCase() || null);

      if (
        sameCoupon &&
        pending.qrCode &&
        pending.checkoutUrl &&
        !pending.paymentReviewReason
      ) {
        return this.serializeOrder(pending);
      }

      // Nếu học viên đổi mã giảm giá khác, hủy đơn chờ cũ để tạo mã QR mới đúng số tiền
      await this.closePendingOrder(
        pending,
        OrderStatus.CANCELLED,
        'Thay thế bởi đơn hàng mới',
      );
      await this.payosService.cancelPaymentLink(
        pending.payosOrderCode,
        'Tạo đơn hàng mới với số tiền cập nhật',
      );
    }

    const pricing = await this.computePriceAndCoupon(
      course,
      dto.couponCode,
      studentId,
    );

    let orderCode = generateOrderCode();
    for (let i = 0; i < 5; i += 1) {
      const exists = await this.orderModel.exists({ orderCode }).exec();
      if (!exists) break;
      orderCode = generateOrderCode();
    }

    let payosOrderCode = generatePayosOrderCode();
    for (let i = 0; i < 5; i += 1) {
      const exists = await this.orderModel.exists({ payosOrderCode }).exec();
      if (!exists) break;
      payosOrderCode = generatePayosOrderCode();
    }

    const expireMinutes = this.getOrderExpireMinutes();
    const expiresAt = new Date(Date.now() + expireMinutes * 60 * 1000);
    const expiredAtUnix = Math.floor(expiresAt.getTime() / 1000);
    const clientOrigin = this.getPrimaryClientOrigin();

    // Tạo bản ghi đơn hàng trước để lấy ObjectId cho returnUrl / cancelUrl
    const createdOrder = new this.orderModel({
      orderCode,
      payosOrderCode,
      studentId: studentObjectId,
      courseId: courseObjectId,
      originalPrice: pricing.originalPrice,
      discountPrice: pricing.courseDiscountPrice,
      couponCode: pricing.couponCode,
      campaignId: pricing.coupon?.campaignId ?? null,
      couponId: pricing.coupon?.couponId ?? null,
      couponSnapshot: pricing.coupon?.snapshot ?? null,
      discountAmount: pricing.discountAmount,
      finalAmount: pricing.finalAmount,
      status: OrderStatus.PENDING,
      paymentMethod: PaymentMethod.PAYOS_VIETQR,
      transferDescription: `NEXTCODE ${orderCode}`,
      expiresAt,
    });

    const orderIdStr = createdOrder._id.toString();
    const returnUrl = `${clientOrigin}/checkout/${dto.courseId}?orderId=${orderIdStr}&payment=success`;
    const cancelUrl = `${clientOrigin}/checkout/${dto.courseId}?orderId=${orderIdStr}&payment=cancel`;

    await createdOrder.save();
    try {
      if (pricing.coupon) {
        const reserved = await this.couponsService.reserve(
          pricing.coupon.code,
          {
            courseId: dto.courseId,
            userId: studentId,
            baseAmount: pricing.baseAmount,
            onSale: pricing.courseDiscountPrice !== null,
          },
          orderIdStr,
          expiresAt,
        );
        if (reserved.discountAmount !== pricing.discountAmount)
          throw new ConflictException(
            'Chính sách mã đã thay đổi, vui lòng thử lại',
          );
      }
      const payosLink = await this.payosService.createPaymentLink({
        orderCode: payosOrderCode,
        amount: pricing.finalAmount,
        description: `NEXTCODE ${orderCode}`,
        returnUrl,
        cancelUrl,
        expiredAt: expiredAtUnix,
      });

      createdOrder.paymentLinkId = payosLink.paymentLinkId;
      createdOrder.checkoutUrl = payosLink.checkoutUrl;
      createdOrder.qrCode = payosLink.qrCode;
      createdOrder.qrImageUrl = payosLink.qrImageUrl;
      createdOrder.bankBin = payosLink.bin;
      createdOrder.bankName = payosLink.bankName;
      createdOrder.accountNumber = payosLink.accountNumber;
      createdOrder.accountName = payosLink.accountName;
      createdOrder.transferDescription = payosLink.description;

      // A webhook may have completed the persisted order while payOS was returning.
      await this.orderModel
        .updateOne(
          { _id: createdOrder._id },
          {
            $set: {
              paymentLinkId: createdOrder.paymentLinkId,
              checkoutUrl: createdOrder.checkoutUrl,
              qrCode: createdOrder.qrCode,
              qrImageUrl: createdOrder.qrImageUrl,
              bankBin: createdOrder.bankBin,
              bankName: createdOrder.bankName,
              accountNumber: createdOrder.accountNumber,
              accountName: createdOrder.accountName,
              transferDescription: createdOrder.transferDescription,
            },
          },
        )
        .exec();
      return this.serializeOrder(await this.findOrderOrThrow(orderIdStr));
    } catch (error) {
      // Cancel first: a timeout may mean a link exists even though creation threw.
      await this.payosService.cancelPaymentLink(
        payosOrderCode,
        'Không hoàn tất tạo đơn',
      );
      await this.closePendingOrder(
        createdOrder,
        OrderStatus.CANCELLED,
        'Không hoàn tất tạo mã QR hoặc giữ lượt',
      );
      throw error;
    }
  }

  async getOrderByIdForUser(
    orderId: string,
    user: CurrentUserData,
  ): Promise<OrderDetailResponseDto> {
    const order = await this.findOrderOrThrow(orderId);
    this.assertCanAccessOrder(order, user);

    if (order.status === OrderStatus.PENDING) {
      await this.syncOrderWithPayosInternal(order);
      if (
        order.status === OrderStatus.PENDING &&
        order.expiresAt <= new Date()
      ) {
        await this.closePendingOrder(
          order,
          OrderStatus.EXPIRED,
          'Đơn hàng quá hạn thanh toán',
        );
      }
    }

    return this.serializeOrder(order);
  }

  async syncOrderPayment(
    orderId: string,
    user: CurrentUserData,
  ): Promise<OrderDetailResponseDto> {
    const order = await this.findOrderOrThrow(orderId);
    this.assertCanAccessOrder(order, user);

    if (order.status === OrderStatus.PENDING) {
      await this.syncOrderWithPayosInternal(order);
    }

    return this.serializeOrder(order);
  }

  async handlePayosWebhook(
    payload: PayosWebhookPayloadDto,
  ): Promise<{ success: boolean; message: string }> {
    const isValid = this.payosService.verifyWebhookSignature(
      payload.data,
      payload.signature,
    );

    if (!isValid) {
      this.logger.warn('Từ chối webhook payOS do chữ ký không hợp lệ');
      throw new BadRequestException('Chữ ký webhook không hợp lệ');
    }

    const data = payload.data;
    const payosOrderCode = Number(data.orderCode);
    const amount = Number(data.amount ?? 0);
    const reference = String(
      data.reference || `PAYOS-${payosOrderCode}-${Date.now()}`,
    ).trim();
    const txCode = String(data.code ?? payload.code ?? '');

    if (!Number.isFinite(payosOrderCode) || payosOrderCode <= 0) {
      return { success: true, message: 'Dữ liệu kiểm thử đã được ghi nhận' };
    }

    const order = await this.orderModel.findOne({ payosOrderCode }).exec();

    // Khi bấm nút "Kiểm tra" webhook trên trang quản trị payOS, payOS gửi orderCode mẫu (ví dụ 123)
    if (!order) {
      this.logger.log(
        `Nhận webhook kiểm thử từ payOS (orderCode=${payosOrderCode})`,
      );
      return {
        success: true,
        message: 'Xác thực kết nối Webhook payOS thành công',
      };
    }

    if (txCode && txCode !== '00') {
      return {
        success: true,
        message: 'Bỏ qua giao dịch chưa thành công',
      };
    }

    if (amount < order.finalAmount) {
      this.logger.warn(
        `Đơn ${order.orderCode} nhận số tiền ${amount}đ thấp hơn số tiền cần thanh toán ${order.finalAmount}đ`,
      );
      await this.recordTransactionIfNotExists({
        order,
        amount,
        reference,
        provider: 'PAYOS',
        status: 'FAILED',
        data,
      });
      return {
        success: true,
        message: 'Số tiền chuyển khoản chưa đủ để hoàn tất đơn hàng',
      };
    }

    await this.completeOrderWithTransaction({
      order,
      amount,
      reference,
      paymentMethod: PaymentMethod.PAYOS_VIETQR,
      provider: 'PAYOS',
      data,
    });

    return {
      success: true,
      message: 'Xử lý thanh toán đơn hàng thành công',
    };
  }

  async simulateOrderPayment(
    orderId: string,
    user: CurrentUserData,
  ): Promise<OrderDetailResponseDto> {
    if (!this.isSimulationEnabled()) {
      throw new ForbiddenException(
        'Chức năng giả lập thanh toán đã bị khóa trên môi trường Production',
      );
    }

    const order = await this.findOrderOrThrow(orderId);
    this.assertCanAccessOrder(order, user);

    if (order.status === OrderStatus.COMPLETED) {
      return this.serializeOrder(order);
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException(
        'Chỉ có thể giả lập thanh toán cho đơn hàng đang ở trạng thái Chờ thanh toán',
      );
    }

    const reference = `SIM-${order.orderCode}-${Date.now()}`;
    await this.completeOrderWithTransaction({
      order,
      amount: order.finalAmount,
      reference,
      paymentMethod: PaymentMethod.SIMULATION,
      provider: 'SIMULATION',
      data: {
        simulatedBy: user.userId,
        simulatedAt: new Date().toISOString(),
      },
    });

    await this.payosService.cancelPaymentLink(
      order.payosOrderCode,
      'Đã xác nhận qua chế độ mô phỏng luận văn',
    );

    return this.serializeOrder(order);
  }

  async confirmOrderManually(
    orderId: string,
    adminUser: CurrentUserData,
  ): Promise<OrderDetailResponseDto> {
    const order = await this.findOrderOrThrow(orderId);

    if (order.status === OrderStatus.COMPLETED) {
      return this.serializeOrder(order);
    }

    if (
      order.status !== OrderStatus.PENDING &&
      order.status !== OrderStatus.EXPIRED
    ) {
      throw new BadRequestException('Không thể xác nhận đơn hàng đã bị hủy');
    }

    const reference = `MANUAL-${order.orderCode}-${Date.now()}`;
    await this.completeOrderWithTransaction({
      order,
      amount: order.finalAmount,
      reference,
      paymentMethod: PaymentMethod.MANUAL,
      provider: 'MANUAL',
      data: {
        confirmedBy: adminUser.userId,
        confirmedRole: adminUser.role,
        confirmedAt: new Date().toISOString(),
      },
    });

    await this.payosService.cancelPaymentLink(
      order.payosOrderCode,
      'Admin/Kế toán đã xác nhận thủ công',
    );

    return this.serializeOrder(order);
  }

  async cancelOrder(
    orderId: string,
    user: CurrentUserData,
    dto: CancelOrderDto,
  ): Promise<OrderDetailResponseDto> {
    const order = await this.findOrderOrThrow(orderId);
    this.assertCanAccessOrder(order, user);

    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException(
        'Đơn hàng đã hoàn tất thanh toán, không thể hủy',
      );
    }

    if (order.status === OrderStatus.PENDING) {
      const reason = dto.reason?.trim() || 'Người dùng chủ động hủy đơn hàng';
      await this.closePendingOrder(order, OrderStatus.CANCELLED, reason);
      await this.payosService.cancelPaymentLink(order.payosOrderCode, reason);
    }

    return this.serializeOrder(order);
  }

  async getMyOrders(
    studentId: string,
    query: MyOrdersQueryDto,
  ): Promise<MyOrdersResponseDto> {
    const studentObjectId = new Types.ObjectId(studentId);
    const filter: Record<string, unknown> = {
      studentId: studentObjectId,
    };
    if (query.status) {
      filter.status = query.status;
    }

    const orders = await this.orderModel
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .exec();

    // Tự động kiểm tra các đơn PENDING gần đây
    const now = new Date();
    for (const order of orders) {
      if (order.status === OrderStatus.PENDING) {
        if (order.expiresAt <= now) {
          await this.syncOrderWithPayosInternal(order);
          if (
            order.status === OrderStatus.PENDING &&
            !order.paymentReviewReason
          )
            await this.closePendingOrder(
              order,
              OrderStatus.EXPIRED,
              'Đơn hàng quá hạn thanh toán',
            );
        }
      }
    }

    const serializedOrders = await Promise.all(
      orders.map((order) => this.serializeOrder(order)),
    );

    const txDocs = await this.transactionModel
      .find({
        studentId: studentObjectId,
        status: 'SUCCESS',
      })
      .sort({ createdAt: -1 })
      .limit(50)
      .exec();

    const courseIds = Array.from(
      new Set(txDocs.map((tx) => tx.courseId.toString())),
    ).map((id) => new Types.ObjectId(id));

    const courses = await this.courseModel
      .find({ _id: { $in: courseIds } }, { title: 1 })
      .lean()
      .exec();
    const courseTitleMap = new Map(
      courses.map((c) => [c._id.toString(), c.title]),
    );

    return {
      orders: serializedOrders,
      transactions: txDocs.map((tx) => ({
        id: tx._id.toString(),
        orderId: tx.orderId.toString(),
        orderCode: tx.orderCode,
        courseId: tx.courseId.toString(),
        courseTitle:
          courseTitleMap.get(tx.courseId.toString()) ?? 'Khóa học NextCode',
        amount: tx.amount,
        reference: tx.reference,
        provider: tx.provider,
        transactionDateTime: tx.transactionDateTime,
        createdAt: tx.createdAt.toISOString(),
      })),
    };
  }

  /** Read-only history: all filters and summary stay scoped to the authenticated student. */
  async getMyHistory(
    studentId: string,
    query: MyOrderHistoryQueryDto,
  ): Promise<MyOrderHistoryResponseDto> {
    const studentObjectId = new Types.ObjectId(studentId);
    const scope = { studentId: studentObjectId };
    const view = query.view ?? 'orders';
    const filter: Record<string, unknown> = { ...scope };
    if (view === 'transactions') filter.status = 'SUCCESS';
    else if (query.status) filter.status = query.status;
    if (query.orderId) {
      filter[view === 'transactions' ? 'orderId' : '_id'] = new Types.ObjectId(
        query.orderId,
      );
    }
    if (query.from || query.to) {
      const from = query.from ? new Date(query.from) : undefined;
      const to = query.to ? new Date(query.to) : undefined;
      if (from && to && from >= to)
        throw new BadRequestException('Khoảng thời gian không hợp lệ');
      filter.createdAt = {
        ...(from ? { $gte: from } : {}),
        ...(to ? { $lt: to } : {}),
      };
    }
    const keyword = query.keyword?.trim();
    if (keyword) {
      const regex = new RegExp(
        keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i',
      );
      const courses = await this.courseModel
        .find({ title: regex }, { _id: 1 })
        .lean()
        .exec();
      filter.$or = [
        { orderCode: regex },
        { courseId: { $in: courses.map((course) => course._id) } },
        ...(view === 'transactions' ? [{ reference: regex }] : []),
      ];
    }
    const [orderStats, totalTransactions] = await Promise.all([
      this.orderModel
        .aggregate<{
          totalOrders: number;
          pendingOrders: number;
          completedOrders: number;
          cancelledOrders: number;
          totalPaid: number;
        }>([
          { $match: scope },
          {
            $group: {
              _id: null,
              totalOrders: { $sum: 1 },
              pendingOrders: {
                $sum: {
                  $cond: [{ $eq: ['$status', OrderStatus.PENDING] }, 1, 0],
                },
              },
              completedOrders: {
                $sum: {
                  $cond: [{ $eq: ['$status', OrderStatus.COMPLETED] }, 1, 0],
                },
              },
              cancelledOrders: {
                $sum: {
                  $cond: [
                    {
                      $in: [
                        '$status',
                        [OrderStatus.CANCELLED, OrderStatus.EXPIRED],
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
              totalPaid: {
                $sum: {
                  $cond: [
                    { $eq: ['$status', OrderStatus.COMPLETED] },
                    '$finalAmount',
                    0,
                  ],
                },
              },
            },
          },
        ])
        .exec(),
      this.transactionModel
        .countDocuments({ ...scope, status: 'SUCCESS' })
        .exec(),
    ]);
    const limit = Math.min(50, Math.max(1, query.limit ?? 5));
    const total =
      view === 'transactions'
        ? await this.transactionModel.countDocuments(filter).exec()
        : await this.orderModel.countDocuments(filter).exec();
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(totalPages, Math.max(1, query.page ?? 1));
    const amountField = view === 'transactions' ? 'amount' : 'finalAmount';
    const sort: Record<string, 1 | -1> =
      query.sort === 'oldest'
        ? { createdAt: 1, _id: 1 }
        : query.sort === 'amount_asc' || query.sort === 'amount_desc'
          ? {
              [amountField]: query.sort === 'amount_asc' ? 1 : -1,
              createdAt: -1,
              _id: -1,
            }
          : { createdAt: -1, _id: -1 };
    const response: MyOrderHistoryResponseDto = {
      orders: [],
      transactions: [],
      total,
      page,
      limit,
      totalPages,
      summary: {
        totalOrders: orderStats[0]?.totalOrders ?? 0,
        pendingOrders: orderStats[0]?.pendingOrders ?? 0,
        completedOrders: orderStats[0]?.completedOrders ?? 0,
        cancelledOrders: orderStats[0]?.cancelledOrders ?? 0,
        totalPaid: orderStats[0]?.totalPaid ?? 0,
        totalTransactions,
      },
    };
    if (view === 'orders') {
      const orders = await this.orderModel
        .find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec();
      response.orders = await Promise.all(
        orders.map((order) => this.serializeOrder(order)),
      );
    } else {
      const transactions = await this.transactionModel
        .find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec();
      const courseIds = [
        ...new Set(transactions.map((tx) => tx.courseId.toString())),
      ].map((id) => new Types.ObjectId(id));
      const courses = await this.courseModel
        .find({ _id: { $in: courseIds } }, { title: 1 })
        .lean()
        .exec();
      const titles = new Map(
        courses.map((course) => [course._id.toString(), course.title]),
      );
      response.transactions = transactions.map((tx) => ({
        id: tx._id.toString(),
        orderId: tx.orderId.toString(),
        orderCode: tx.orderCode,
        courseId: tx.courseId.toString(),
        courseTitle: titles.get(tx.courseId.toString()) ?? 'Khóa học NextCode',
        amount: tx.amount,
        reference: tx.reference,
        provider: tx.provider,
        transactionDateTime: tx.transactionDateTime,
        createdAt: tx.createdAt.toISOString(),
      }));
    }
    return response;
  }

  async getManageOrders(
    query: ManageOrdersQueryDto,
  ): Promise<ManageOrdersResponseDto> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 12));

    const filter: Record<string, unknown> = {};
    if (query.status) {
      filter.status =
        query.status === OrderStatus.CANCELLED
          ? { $in: [OrderStatus.CANCELLED, OrderStatus.EXPIRED] }
          : query.status;
    }

    const keyword = query.keyword?.trim();
    if (keyword) {
      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');

      const [matchedUsers, matchedCourses] = await Promise.all([
        this.userModel
          .find({ $or: [{ fullName: regex }, { email: regex }] }, { _id: 1 })
          .lean()
          .exec(),
        this.courseModel.find({ title: regex }, { _id: 1 }).lean().exec(),
      ]);

      filter.$or = [
        { orderCode: regex },
        { studentId: { $in: matchedUsers.map((u) => u._id) } },
        { courseId: { $in: matchedCourses.map((c) => c._id) } },
      ];
    }

    const [
      total,
      orders,
      totalOrders,
      completedOrders,
      pendingOrders,
      cancelledOrders,
      revenueAgg,
    ] = await Promise.all([
      this.orderModel.countDocuments(filter).exec(),
      this.orderModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.orderModel.countDocuments().exec(),
      this.orderModel.countDocuments({ status: OrderStatus.COMPLETED }).exec(),
      this.orderModel.countDocuments({ status: OrderStatus.PENDING }).exec(),
      this.orderModel
        .countDocuments({
          status: { $in: [OrderStatus.CANCELLED, OrderStatus.EXPIRED] },
        })
        .exec(),
      this.orderModel
        .aggregate<{ totalRevenue: number }>([
          { $match: { status: OrderStatus.COMPLETED } },
          { $group: { _id: null, totalRevenue: { $sum: '$finalAmount' } } },
        ])
        .exec(),
    ]);

    const items = await Promise.all(
      orders.map((order) => this.serializeOrder(order)),
    );

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      stats: {
        totalOrders,
        completedOrders,
        pendingOrders,
        cancelledOrders,
        totalRevenue: revenueAgg[0]?.totalRevenue ?? 0,
      },
    };
  }

  private async syncOrderWithPayosInternal(
    order: OrderDocument,
  ): Promise<void> {
    if (order.status !== OrderStatus.PENDING) return;

    const info = await this.payosService.getPaymentLinkInfo(
      order.payosOrderCode,
    );
    if (!info) return;

    if (info.status === 'PAID' && info.amountPaid >= order.finalAmount) {
      const firstTx = info.transactions?.[0];
      const reference =
        firstTx?.reference || `PAYOS-${order.payosOrderCode}-${info.id}`;

      await this.completeOrderWithTransaction({
        order,
        amount: info.amountPaid,
        reference,
        paymentMethod: PaymentMethod.PAYOS_VIETQR,
        provider: 'PAYOS',
        data: (firstTx as unknown as Record<string, unknown>) ?? {
          payosStatus: info.status,
          paymentLinkId: info.id,
        },
      });
      return;
    }

    if (info.status === 'CANCELLED' || info.status === 'EXPIRED') {
      await this.closePendingOrder(
        order,
        info.status === 'CANCELLED'
          ? OrderStatus.CANCELLED
          : OrderStatus.EXPIRED,
        info.status === 'CANCELLED'
          ? 'Đã hủy trên cổng thanh toán payOS'
          : 'Hết thời hạn thanh toán trên payOS',
      );
    }
  }

  private async completeOrderWithTransaction(params: {
    order: OrderDocument;
    amount: number;
    reference: string;
    paymentMethod: PaymentMethod;
    provider: 'PAYOS' | 'SIMULATION' | 'MANUAL';
    data: Record<string, unknown>;
  }): Promise<void> {
    const { order, amount, reference, paymentMethod, provider, data } = params;

    await this.recordTransactionIfNotExists({
      order,
      amount,
      reference,
      provider,
      status: 'SUCCESS',
      data,
    });

    if (
      order.couponId &&
      !(await this.couponsService.consume(String(order._id)))
    ) {
      order.paymentReviewReason =
        'Đã nhận thanh toán nhưng lượt mã đã được trả. Admin cần đối soát giao dịch trước khi cấp quyền học.';
      await order.save();
      this.logger.warn(`Đơn ${order.orderCode}: ${order.paymentReviewReason}`);
      return;
    }

    if (order.status !== OrderStatus.COMPLETED) {
      order.status = OrderStatus.COMPLETED;
      order.paymentMethod = paymentMethod;
      order.transactionReference = reference;
      order.paidAt = new Date();
      order.cancelledAt = null;
      order.cancelReason = null;
      await order.save();
    }

    await this.enrollmentsService.createEnrollmentForCompletedOrder(
      order.studentId.toString(),
      order.courseId.toString(),
    );
  }

  private async recordTransactionIfNotExists(params: {
    order: OrderDocument;
    amount: number;
    reference: string;
    provider: 'PAYOS' | 'SIMULATION' | 'MANUAL';
    status: 'SUCCESS' | 'IGNORED' | 'FAILED';
    data: Record<string, unknown>;
  }): Promise<void> {
    const { order, amount, reference, provider, status, data } = params;
    const exists = await this.transactionModel.exists({ reference }).exec();
    if (exists) return;

    try {
      await this.transactionModel.create({
        orderId: order._id,
        orderCode: order.orderCode,
        payosOrderCode: order.payosOrderCode,
        studentId: order.studentId,
        courseId: order.courseId,
        amount,
        reference,
        provider,
        status,
        counterAccountBankId:
          typeof data.counterAccountBankId === 'string'
            ? data.counterAccountBankId
            : null,
        counterAccountName:
          typeof data.counterAccountName === 'string'
            ? data.counterAccountName
            : null,
        counterAccountNumber:
          typeof data.counterAccountNumber === 'string'
            ? data.counterAccountNumber
            : null,
        transactionDateTime:
          typeof data.transactionDateTime === 'string'
            ? data.transactionDateTime
            : new Date().toISOString(),
        rawPayload: data,
      });
    } catch (error) {
      // Bỏ qua lỗi trùng khóa unique nếu 2 request song song cùng ghi 1 reference
      if ((error as { code?: number })?.code !== 11000) throw error;
    }
  }

  private async findOrderOrThrow(orderId: string): Promise<OrderDocument> {
    if (!isValidObjectId(orderId)) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }

    const order = await this.orderModel
      .findById(new Types.ObjectId(orderId))
      .exec();

    if (!order) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }

    return order;
  }

  private assertCanAccessOrder(
    order: OrderDocument,
    user: CurrentUserData,
  ): void {
    if (user.role === Role.ADMIN || user.role === Role.ACCOUNTANT) {
      return;
    }
    if (order.studentId.toString() !== user.userId) {
      throw new ForbiddenException('Bạn không có quyền truy cập đơn hàng này');
    }
  }

  private async serializeOrder(
    order: OrderDocument,
  ): Promise<OrderDetailResponseDto> {
    const [student, course] = await Promise.all([
      this.userModel
        .findById(order.studentId, { fullName: 1, email: 1 })
        .lean()
        .exec(),
      this.courseModel
        .findById(order.courseId, {
          title: 1,
          thumbnail: 1,
          instructorId: 1,
        })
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
      id: order._id.toString(),
      orderCode: order.orderCode,
      payosOrderCode: order.payosOrderCode,
      studentId: order.studentId.toString(),
      studentName: student?.fullName ?? 'Học viên NextCode',
      studentEmail: student?.email ?? '',
      courseId: order.courseId.toString(),
      courseTitle: course?.title ?? 'Khóa học Pro NextCode',
      courseThumbnail: course?.thumbnail ?? null,
      instructorName: instructor?.fullName ?? 'Giảng viên NextCode',
      originalPrice: order.originalPrice,
      discountPrice: order.discountPrice ?? null,
      couponCode: order.couponCode ?? null,
      paymentReviewReason: order.paymentReviewReason ?? null,
      discountAmount: order.discountAmount,
      finalAmount: order.finalAmount,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentLinkId: order.paymentLinkId ?? null,
      checkoutUrl: order.checkoutUrl ?? null,
      qrCode: order.qrCode ?? null,
      qrImageUrl: order.qrImageUrl ?? null,
      bankBin: order.bankBin ?? null,
      bankName: order.bankName ?? null,
      accountNumber: order.accountNumber ?? null,
      accountName: order.accountName ?? null,
      transferDescription: order.transferDescription ?? null,
      transactionReference: order.transactionReference ?? null,
      simulationEnabled: this.isSimulationEnabled(),
      expiresAt: order.expiresAt.toISOString(),
      paidAt: order.paidAt ? order.paidAt.toISOString() : null,
      cancelledAt: order.cancelledAt ? order.cancelledAt.toISOString() : null,
      cancelReason: order.cancelReason ?? null,
      createdAt: order.createdAt.toISOString(),
    };
  }
}
