import { describe, expect, it, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Types } from 'mongoose';
import type { Request, Response } from 'express';
import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';
import { Role } from '../../common/constants/roles.enum.js';

describe('KT75 - Đổi mật khẩu và thu hồi toàn bộ phiên đăng nhập cũ (Phương án A)', () => {
  it('thu hồi toàn bộ refresh token của người dùng sau khi đổi mật khẩu thành công', async () => {
    const userId = new Types.ObjectId();
    const oldHash = await argon2.hash('OldPassword123');
    let savedHash = oldHash;

    const query = {
      select: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue({
        _id: userId,
        id: userId.toString(),
        passwordHash: oldHash,
      }),
    };
    const userModel = {
      findById: vi.fn().mockReturnValue(query),
      findByIdAndUpdate: vi.fn().mockImplementation((_id, update) => {
        savedHash = update.passwordHash;
        return { exec: vi.fn().mockResolvedValue({ _id: userId }) };
      }),
    };

    const execMock = vi.fn().mockResolvedValue({ modifiedCount: 2 });
    const refreshTokenModel = {
      updateMany: vi.fn().mockReturnValue({ exec: execMock }),
    };

    const service = new UsersService(
      userModel as never,
      {} as never,
      refreshTokenModel as never,
    );

    const res = await service.changePassword(userId.toString(), {
      currentPassword: 'OldPassword123',
      newPassword: 'NewPassword456',
      confirmPassword: 'NewPassword456',
    });

    expect(res.message).toContain('Đổi mật khẩu thành công');
    expect(await argon2.verify(savedHash, 'NewPassword456')).toBe(true);
    expect(refreshTokenModel.updateMany).toHaveBeenCalledTimes(1);
    expect(refreshTokenModel.updateMany).toHaveBeenCalledWith(
      { userId },
      { isRevoked: true },
    );
    expect(execMock).toHaveBeenCalledTimes(1);
  });

  it('không thu hồi phiên khi mật khẩu hiện tại sai hoặc xác nhận không khớp', async () => {
    const userId = new Types.ObjectId();
    const oldHash = await argon2.hash('OldPassword123');

    const query = {
      select: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue({
        _id: userId,
        id: userId.toString(),
        passwordHash: oldHash,
      }),
    };
    const userModel = {
      findById: vi.fn().mockReturnValue(query),
      findByIdAndUpdate: vi.fn(),
    };

    const refreshTokenModel = {
      updateMany: vi.fn().mockReturnValue({ exec: vi.fn() }),
    };

    const service = new UsersService(
      userModel as never,
      {} as never,
      refreshTokenModel as never,
    );

    await expect(
      service.changePassword(userId.toString(), {
        currentPassword: 'WrongPassword123',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.changePassword(userId.toString(), {
        currentPassword: 'OldPassword123',
        newPassword: 'NewPassword456',
        confirmPassword: 'MismatchPassword',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(refreshTokenModel.updateMany).not.toHaveBeenCalled();
  });

  it('controller xóa cookie refreshToken theo cổng và cookie mặc định sau khi đổi mật khẩu', async () => {
    const usersService = {
      changePassword: vi.fn().mockResolvedValue({
        message: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại bằng mật khẩu mới.',
      }),
    };
    const controller = new UsersController(usersService as never);
    const clearCookie = vi.fn();
    const req = {
      headers: { 'x-client-port': '5174' },
    } as unknown as Request;
    const res = { clearCookie } as unknown as Response;

    const result = await controller.changePassword(
      { userId: new Types.ObjectId().toString(), email: 'a@b.test', role: Role.STUDENT },
      {
        currentPassword: 'OldPassword123',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      },
      req,
      res,
    );

    expect(result.message).toContain('Đổi mật khẩu thành công');
    expect(clearCookie).toHaveBeenCalledWith(
      'refreshToken_5174',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', path: '/' }),
    );
    expect(clearCookie).toHaveBeenCalledWith(
      'refreshToken',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', path: '/' }),
    );
  });
});
