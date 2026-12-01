import 'reflect-metadata';
import { describe, expect, it, vi } from 'vitest';
import { Types } from 'mongoose';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { OrderStatus } from '../../common/constants/order.enum.js';
import { MyOrderHistoryQueryDto } from './dto/order.dto.js';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { Role } from '../../common/constants/roles.enum.js';
import { ROLES_KEY } from '../../common/decorators/roles.decorator.js';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator.js';

function query<T>(value: T) {
  const result = {
    exec: vi.fn().mockResolvedValue(value),
    sort: vi.fn(),
    skip: vi.fn(),
    limit: vi.fn(),
    lean: vi.fn(),
  };
  for (const key of ['sort', 'skip', 'limit', 'lean'] as const)
    result[key].mockReturnValue(result);
  return result;
}
function setup() {
  const studentId = new Types.ObjectId();
  const orderRows = query<unknown[]>([]);
  const transactionRows = query<unknown[]>([]);
  const orders = {
    find: vi.fn().mockReturnValue(orderRows),
    countDocuments: vi.fn().mockReturnValue(query(63)),
    aggregate: vi.fn().mockReturnValue(
      query([
        {
          totalOrders: 63,
          pendingOrders: 2,
          completedOrders: 50,
          cancelledOrders: 11,
          totalPaid: 649000,
        },
      ]),
    ),
  };
  const transactions = {
    find: vi.fn().mockReturnValue(transactionRows),
    countDocuments: vi.fn().mockReturnValue(query(50)),
  };
  const courses = { find: vi.fn().mockReturnValue(query([])) };
  const service = new OrdersService(
    orders as never,
    transactions as never,
    courses as never,
    {} as never,
    {} as never,
    {} as never,
    {} as never,
    {} as never,
    {} as never,
  );
  return {
    service,
    studentId,
    orders,
    transactions,
    courses,
    orderRows,
    transactionRows,
  };
}
describe('student history read API', () => {
  it('matches the admin cancelled filter with the cancelled/expired summary group', async () => {
    const s = setup();
    await s.service.getManageOrders({
      status: OrderStatus.CANCELLED,
      limit: 5,
    });
    const filter = {
      status: { $in: [OrderStatus.CANCELLED, OrderStatus.EXPIRED] },
    };
    expect(s.orders.find).toHaveBeenCalledWith(filter);
    expect(s.orders.countDocuments).toHaveBeenNthCalledWith(1, filter);
    s.orders.find.mockClear();
    await s.service.getManageOrders({ status: OrderStatus.PENDING, limit: 5 });
    expect(s.orders.find).toHaveBeenCalledWith({ status: OrderStatus.PENDING });
  });
  it('requires student authentication and passes the identity from CurrentUser', () => {
    const handler = OrdersController.prototype.getMyHistory;
    expect(Reflect.getMetadata(ROLES_KEY, handler)).toEqual([Role.STUDENT]);
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, handler)).not.toBe(true);
    const service = { getMyHistory: vi.fn() };
    const controller = new OrdersController(service as never);
    const id = new Types.ObjectId().toString();
    controller.getMyHistory(
      { page: 2 },
      { userId: id, role: Role.STUDENT, email: 'student@example.test' },
    );
    expect(service.getMyHistory).toHaveBeenCalledWith(id, { page: 2 });
  });
  it('paginates past 50 and clamps the page while retaining unfiltered scoped totals', async () => {
    const s = setup();
    const result = await s.service.getMyHistory(s.studentId.toString(), {
      page: 999,
      limit: 5,
      status: OrderStatus.CANCELLED,
    });
    expect(result).toMatchObject({
      total: 63,
      page: 13,
      totalPages: 13,
      summary: {
        totalOrders: 63,
        completedOrders: 50,
        cancelledOrders: 11,
        totalPaid: 649000,
      },
    });
    expect(s.orderRows.skip).toHaveBeenCalledWith(60);
    expect(s.orderRows.limit).toHaveBeenCalledWith(5);
    expect(s.orders.find).toHaveBeenCalledWith({
      studentId: s.studentId,
      status: OrderStatus.CANCELLED,
    });
    const pipeline = s.orders.aggregate.mock.calls[0]![0];
    expect(pipeline[0]).toEqual({ $match: { studentId: s.studentId } });
    expect(pipeline[1].$group.totalPaid.$sum.$cond).toEqual([
      { $eq: ['$status', OrderStatus.COMPLETED] },
      '$finalAmount',
      0,
    ]);
    expect(pipeline[1].$group.cancelledOrders.$sum.$cond).toEqual([
      { $in: ['$status', [OrderStatus.CANCELLED, OrderStatus.EXPIRED]] },
      1,
      0,
    ]);
  });
  it('returns honest zero totals for a new student', async () => {
    const s = setup();
    s.orders.aggregate.mockReturnValue(query([]));
    s.orders.countDocuments.mockReturnValue(query(0));
    s.transactions.countDocuments.mockReturnValue(query(0));
    expect(
      await s.service.getMyHistory(s.studentId.toString(), {}),
    ).toMatchObject({
      orders: [],
      transactions: [],
      total: 0,
      page: 1,
      totalPages: 1,
      summary: {
        totalOrders: 0,
        pendingOrders: 0,
        completedOrders: 0,
        cancelledOrders: 0,
        totalPaid: 0,
        totalTransactions: 0,
      },
    });
  });
  it('keeps successful transactions scoped to the authenticated student, even with a foreign order ID', async () => {
    const s = setup();
    const foreignOrder = new Types.ObjectId();
    await s.service.getMyHistory(s.studentId.toString(), {
      view: 'transactions',
      orderId: foreignOrder.toString(),
      status: OrderStatus.PENDING,
      sort: 'amount_desc',
    });
    expect(s.transactions.find).toHaveBeenCalledWith({
      studentId: s.studentId,
      status: 'SUCCESS',
      orderId: foreignOrder,
    });
    expect(s.transactionRows.sort).toHaveBeenCalledWith({
      amount: -1,
      createdAt: -1,
      _id: -1,
    });
    expect(s.orders.find).not.toHaveBeenCalled();
  });
  it('escapes search syntax, supports course and reference search and exclusive date end', async () => {
    const s = setup();
    await s.service.getMyHistory(s.studentId.toString(), {
      view: 'transactions',
      keyword: 'a+b.*',
      from: '2026-11-01T00:00:00Z',
      to: '2026-12-01T00:00:00Z',
    });
    const filter = s.transactions.find.mock.calls[0]![0];
    expect(filter.studentId).toEqual(s.studentId);
    expect(filter.$or[0].orderCode.test('a+b.*')).toBe(true);
    expect(filter.$or[0].orderCode.test('abXYZ')).toBe(false);
    expect(filter.$or[2].reference).toEqual(filter.$or[0].orderCode);
    expect(filter.createdAt).toEqual({
      $gte: new Date('2026-11-01T00:00:00Z'),
      $lt: new Date('2026-12-01T00:00:00Z'),
    });
  });
  it('rejects reversed ranges before accessing data', async () => {
    const s = setup();
    await expect(
      s.service.getMyHistory(s.studentId.toString(), {
        from: '2026-12-02',
        to: '2026-12-01',
      }),
    ).rejects.toThrow('Khoảng thời gian');
    expect(s.orders.find).not.toHaveBeenCalled();
  });
  it('validates paging, enum, date, object ID and rejects injected ownership', async () => {
    const valid = plainToInstance(MyOrderHistoryQueryDto, {
      view: 'transactions',
      page: '2',
      limit: '5',
      sort: 'oldest',
    });
    expect(await validate(valid)).toEqual([]);
    expect(valid.page).toBe(2);
    const invalid = plainToInstance(MyOrderHistoryQueryDto, {
      view: 'all',
      page: 0,
      limit: 100,
      from: 'wrong',
      orderId: 'wrong',
      studentId: new Types.ObjectId().toString(),
    });
    const errors = await validate(invalid, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    expect(errors.map((e) => e.property)).toEqual(
      expect.arrayContaining([
        'view',
        'page',
        'limit',
        'from',
        'orderId',
        'studentId',
      ]),
    );
  });
});
