import { describe, expect, it, vi } from 'vitest';
import { Types } from 'mongoose';
import * as argon2 from 'argon2';
import { AuthService } from './auth.service.js';
import { UserStatus } from '../../common/constants/user-status.enum.js';

function setup() {
  const id = new Types.ObjectId();
  const userId = new Types.ObjectId();
  const token = `${id.toHexString()}.${'a'.repeat(80)}`;
  const record = {
    _id: id,
    userId,
    tokenHash: 'stored-hash',
    isRevoked: false,
    save: vi.fn().mockResolvedValue(undefined),
  };
  const sort = vi.fn().mockResolvedValue([record]);
  const model = {
    create: vi.fn(),
    findOne: vi.fn().mockResolvedValue(record),
    find: vi.fn().mockReturnValue({ sort }),
    updateMany: vi.fn().mockResolvedValue({}),
  };
  const users = {
    findById: vi
      .fn()
      .mockResolvedValue({
        id: userId.toHexString(),
        role: 'STUDENT',
        status: UserStatus.ACTIVE,
        email: 'test@example.test',
      }),
  };
  const service = new AuthService(
    users as never,
    {} as never,
    { signAsync: vi.fn().mockResolvedValue('access') } as never,
    { get: vi.fn() } as never,
    {} as never,
    model as never,
  );
  const verify = vi
    .spyOn(service as never, 'verifyHash')
    .mockResolvedValue(true as never);
  vi.spyOn(service, 'generateRefreshToken').mockResolvedValue('rotated-token');
  return { service, model, users, record, id, token, verify, sort };
}
describe('refresh session lookup', () => {
  it('verifies one indexed record without scanning other sessions', async () => {
    const s = setup();
    expect(await s.service.refresh(s.token)).toEqual({
      accessToken: 'access',
      refreshToken: 'rotated-token',
    });
    expect(s.model.findOne).toHaveBeenCalledWith({
      _id: s.id,
      expiresAt: { $gt: expect.any(Date) },
    });
    expect(s.model.find).not.toHaveBeenCalled();
    expect(s.verify).toHaveBeenCalledTimes(1);
    expect(s.record.save).toHaveBeenCalled();
    expect(s.record.isRevoked).toBe(true);
  });
  it('does not revoke sessions for a wrong secret with a valid selector', async () => {
    const s = setup();
    s.verify.mockResolvedValue(false as never);
    await expect(s.service.refresh(s.token)).rejects.toThrow(
      'Refresh token không hợp lệ',
    );
    expect(s.model.updateMany).not.toHaveBeenCalled();
    expect(s.record.save).not.toHaveBeenCalled();
  });
  it('rejects expired or unknown selectors without trying the legacy scan', async () => {
    const s = setup();
    s.model.findOne.mockResolvedValue(null);
    await expect(s.service.refresh(s.token)).rejects.toThrow();
    expect(s.verify).not.toHaveBeenCalled();
    expect(s.model.find).not.toHaveBeenCalled();
  });
  it('keeps reuse detection and revokes the owner sessions for a verified revoked token', async () => {
    const s = setup();
    s.record.isRevoked = true;
    await expect(s.service.refresh(s.token)).rejects.toThrow(
      'Tất cả phiên đăng nhập',
    );
    expect(s.model.updateMany).toHaveBeenCalledWith(
      { userId: s.record.userId },
      { isRevoked: true },
    );
    expect(s.service.generateRefreshToken).not.toHaveBeenCalled();
  });
  it('migrates a valid legacy cookie and still checks revoked legacy cookies', async () => {
    const s = setup();
    await s.service.refresh('b'.repeat(80));
    expect(s.sort).toHaveBeenCalledWith({ isRevoked: 1, _id: -1 });
    expect(s.service.generateRefreshToken).toHaveBeenCalled();
    await expect(s.service.refresh('b'.repeat(80))).rejects.toThrow(
      'Tất cả phiên đăng nhập',
    );
  });
  it('rejects malformed cookies before querying or hashing', async () => {
    const s = setup();
    for (const value of ['', 'bad', `${s.id}.bad`, 'a'.repeat(500)])
      await expect(s.service.refresh(value)).rejects.toThrow();
    expect(s.model.find).not.toHaveBeenCalled();
    expect(s.model.findOne).not.toHaveBeenCalled();
  });
  it('checks account status before granting access', async () => {
    const s = setup();
    s.users.findById.mockResolvedValue({
      id: '',
      role: 'STUDENT',
      status: UserStatus.LOCKED,
      email: '',
    });
    await expect(s.service.refresh(s.token)).rejects.toThrow('đã bị khóa');
    expect(s.service.generateRefreshToken).not.toHaveBeenCalled();
  });
  it('logs out through the indexed lookup and revokes only the matching record', async () => {
    const s = setup();
    await s.service.logout(s.token);
    expect(s.model.find).not.toHaveBeenCalled();
    expect(s.record.save).toHaveBeenCalledTimes(1);
    expect(s.model.updateMany).not.toHaveBeenCalled();
  });
  it('generates a random secret bound to its selector, storing only an Argon2 hash', async () => {
    const s = setup();
    vi.mocked(s.service.generateRefreshToken).mockRestore();
    const token = await s.service.generateRefreshToken(
      s.record.userId.toHexString(),
    );
    expect(token).toMatch(/^[a-f0-9]{24}\.[a-f0-9]{80}$/);
    const saved = s.model.create.mock.calls[0]![0];
    expect(saved._id.toHexString()).toBe(token.split('.')[0]);
    expect(saved.tokenHash).not.toContain(token);
    expect(await argon2.verify(saved.tokenHash, token)).toBe(true);
  });
});
