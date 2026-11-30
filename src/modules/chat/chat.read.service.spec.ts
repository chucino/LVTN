import { describe, it, expect, vi } from 'vitest';
import { ChatReadService } from './chat.read.service.js';
import type { Connection } from 'mongoose';
describe('Chat read isolation', () => {
  it('rejects locked users before reading private data', async () => {
    const findOne = vi.fn().mockResolvedValue({ status: 'LOCKED' });
    const collection = vi.fn(() => ({ findOne }));
    const reader = new ChatReadService({ collection } as unknown as Connection);
    await expect(
      reader.read('507f1f77bcf86cd799439011', 'orders', ''),
    ).rejects.toThrow();
    expect(collection).toHaveBeenCalledTimes(1);
  });
  it('scopes orders to actor and only reads', async () => {
    const find = vi.fn();
    const cursor = {
      project: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([]),
    };
    find.mockReturnValue(cursor);
    const collection = vi.fn((name: string) =>
      name === 'users'
        ? { findOne: vi.fn().mockResolvedValue({ status: 'ACTIVE' }) }
        : { find },
    );
    const reader = new ChatReadService({ collection } as unknown as Connection);
    await reader.read('507f1f77bcf86cd799439011', 'orders', 'another user');
    expect(String(find.mock.calls[0]![0].studentId)).toBe(
      '507f1f77bcf86cd799439011',
    );
    expect(cursor.project).toHaveBeenCalledWith({
      orderCode: 1,
      status: 1,
      finalAmount: 1,
    });
  });
});
