import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  CurrentUser,
  type CurrentUserData,
} from '../../common/decorators/current-user.decorator.js';
import {
  ChangePasswordDto,
  UpdateProfileDto,
} from './dto/user-profile.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('User Profile')
@ApiBearerAuth('bearer')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Lấy thông tin hồ sơ cá nhân của tài khoản đang đăng nhập' })
  @ApiResponse({ status: 200, description: 'Thông tin hồ sơ người dùng' })
  @ApiUnauthorizedResponse({ description: 'Chưa đăng nhập hoặc token không hợp lệ' })
  getProfile(@CurrentUser() currentUser: CurrentUserData) {
    return this.usersService.getProfile(currentUser.userId);
  }

  @Patch('profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cập nhật hồ sơ cá nhân (Họ tên, ngày sinh, nghề nghiệp, lĩnh vực quan tâm, ảnh đại diện)',
  })
  @ApiResponse({ status: 200, description: 'Cập nhật hồ sơ thành công' })
  @ApiBadRequestResponse({ description: 'Dữ liệu đầu vào không hợp lệ' })
  @ApiUnauthorizedResponse({ description: 'Chưa đăng nhập' })
  updateProfile(
    @CurrentUser() currentUser: CurrentUserData,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(currentUser.userId, dto);
  }

  private resolveClientPort(req: Request): string | null {
    const headerPort = req.headers['x-client-port'];
    const rawHeaderPort = Array.isArray(headerPort) ? headerPort[0] : headerPort;
    if (typeof rawHeaderPort === 'string' && /^\d{2,5}$/.test(rawHeaderPort.trim())) {
      return rawHeaderPort.trim();
    }

    const originOrReferer = req.headers.origin || req.headers.referer;
    if (typeof originOrReferer === 'string') {
      try {
        const parsed = new URL(originOrReferer);
        if (/^\d{2,5}$/.test(parsed.port)) {
          return parsed.port;
        }
      } catch {
        // Ignore malformed Origin/Referer
      }
    }

    return null;
  }

  private clearRefreshTokenCookies(req: Request, res: Response) {
    const isProduction = process.env.NODE_ENV === 'production';
    const port = this.resolveClientPort(req);
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax' as const,
      path: '/',
    };
    if (port) {
      res.clearCookie(`refreshToken_${port}`, cookieOptions);
    }
    res.clearCookie('refreshToken', cookieOptions);
  }

  @Patch('profile/password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đổi mật khẩu tài khoản đang đăng nhập' })
  @ApiResponse({ status: 200, description: 'Đổi mật khẩu thành công' })
  @ApiBadRequestResponse({
    description: 'Mật khẩu hiện tại không đúng hoặc mật khẩu mới không hợp lệ',
  })
  @ApiUnauthorizedResponse({ description: 'Chưa đăng nhập' })
  async changePassword(
    @CurrentUser() currentUser: CurrentUserData,
    @Body() dto: ChangePasswordDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.usersService.changePassword(
      currentUser.userId,
      dto,
    );
    this.clearRefreshTokenCookies(req, res);
    return result;
  }
}

