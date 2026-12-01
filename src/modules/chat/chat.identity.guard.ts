import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
export interface ChatRequest extends Request {
  user?: CurrentUserData;
  chatOwner: string;
}
@Injectable()
export class ChatIdentityGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<ChatRequest>();
    const res = context.switchToHttp().getResponse<Response>();
    const authorization = req.headers.authorization;
    if (authorization !== undefined) {
      const match = /^Bearer (\S+)$/.exec(authorization);
      if (!match)
        throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
      try {
        const payload = await this.jwt.verifyAsync(match[1]!, {
          secret: this.config.get<string>('JWT_ACCESS_SECRET'),
        });
        if (
          typeof payload.sub !== 'string' ||
          !/^[a-f0-9]{24}$/i.test(payload.sub)
        )
          throw new Error('invalid subject');
        req.user = {
          userId: payload.sub,
          email: payload.email,
          role: payload.role,
        };
        req.chatOwner = payload.sub;
        return true;
      } catch {
        throw new UnauthorizedException(
          'Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Hãy đăng nhập lại.',
        );
      }
    }
    // A dedicated HMAC cookie cannot be used as a general application JWT.
    const secret = this.config.get<string>('JWT_ACCESS_SECRET');
    if (!secret) throw new UnauthorizedException();
    const sign = (nonce: string) =>
      createHmac('sha256', secret)
        .update('nextcode-chat-guest:' + nonce)
        .digest('hex');
    const cookie =
      typeof req.cookies?.nextcodeChatGuest === 'string'
        ? req.cookies.nextcodeChatGuest
        : '';
    const [nonce, signature] = cookie.split('.');
    const valid =
      !!nonce &&
      /^[a-f0-9]{48}$/.test(nonce) &&
      !!signature &&
      /^[a-f0-9]{64}$/.test(signature) &&
      timingSafeEqual(
        Buffer.from(sign(nonce), 'hex'),
        Buffer.from(signature, 'hex'),
      );
    const value = valid ? nonce! : randomBytes(24).toString('hex');
    if (!valid)
      res.cookie('nextcodeChatGuest', `${value}.${sign(value)}`, {
        httpOnly: true,
        sameSite: 'lax',
        secure: this.config.get('NODE_ENV') === 'production',
        path: '/api/v1/chat',
        maxAge: 86400000,
      });
    req.user = undefined;
    req.chatOwner =
      'guest:' + createHmac('sha256', secret).update(value).digest('hex');
    return true;
  }
}
// Guest identity is limited to public chatbot context; application authentication remains separate.
