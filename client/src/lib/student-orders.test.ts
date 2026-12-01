import { describe, expect, it } from 'vitest';
import {
  orderDateBounds,
  paymentMethodLabel,
  studentOrderAction,
} from './student-orders';

const now = Date.parse('2026-12-01T12:00:00Z');
const base = {
  status: 'PENDING' as const,
  courseId: 'course-a',
  expiresAt: '2026-12-01T12:15:00Z',
  paymentReviewReason: null,
};
describe('student order presentation', () => {
  it('offers payment only for an active pending order', () => {
    expect(studentOrderAction(base, [], now)).toBe('pay');
    expect(
      studentOrderAction(
        { ...base, expiresAt: '2026-12-01T12:00:00Z' },
        [],
        now,
      ),
    ).toBe('check');
    expect(studentOrderAction({ ...base, expiresAt: 'invalid' }, [], now)).toBe(
      'check',
    );
    expect(
      studentOrderAction(
        { ...base, paymentReviewReason: 'Đang đối soát' },
        [],
        now,
      ),
    ).toBe('check');
  });
  it('keeps access for a previously purchased course even on a cancelled duplicate order', () => {
    expect(
      studentOrderAction({ ...base, status: 'CANCELLED' }, ['course-a'], now),
    ).toBe('learn');
    expect(studentOrderAction({ ...base, status: 'COMPLETED' }, [], now)).toBe(
      'learn',
    );
    expect(studentOrderAction({ ...base, status: 'EXPIRED' }, [], now)).toBe(
      'buy',
    );
    expect(
      studentOrderAction(
        { ...base, status: 'CANCELLED' },
        ['another-course'],
        now,
      ),
    ).toBe('buy');
  });
  it('distinguishes demo payments from payOS and manual confirmations', () => {
    expect(paymentMethodLabel('PAYOS')).toBe(
      paymentMethodLabel('PAYOS_VIETQR'),
    );
    expect(paymentMethodLabel('SIMULATION')).toContain('Demo');
    expect(paymentMethodLabel('MANUAL')).toContain('thủ công');
  });
});
describe('calendar date filters', () => {
  it('includes the whole end day across month boundaries', () => {
    const bounds = orderDateBounds('2026-11-30', '2026-11-30');
    const start = new Date(bounds.from!);
    const end = new Date(bounds.to!);
    expect(start.getHours()).toBe(0);
    expect(start.getDate()).toBe(30);
    expect(end.getMonth()).toBe(11);
    expect(end.getDate()).toBe(1);
    expect(end.getHours()).toBe(0);
  });
  it('supports open ranges and rejects impossible or reversed dates', () => {
    expect(orderDateBounds('', '')).toEqual({ from: undefined, to: undefined });
    expect(orderDateBounds('2026-12-01', '').to).toBeUndefined();
    expect(orderDateBounds('', '2026-12-01').from).toBeUndefined();
    expect(() => orderDateBounds('2026-02-30', '')).toThrow();
    expect(() => orderDateBounds('invalid', '')).toThrow();
    expect(() => orderDateBounds('2026-12-02', '2026-12-01')).toThrow();
  });
});
