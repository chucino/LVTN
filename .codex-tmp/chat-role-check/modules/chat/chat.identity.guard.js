var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
let ChatIdentityGuard = class ChatIdentityGuard {
    jwt;
    config;
    constructor(jwt, config) {
        this.jwt = jwt;
        this.config = config;
    }
    async canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const res = context.switchToHttp().getResponse();
        const authorization = req.headers.authorization;
        if (authorization !== undefined) {
            const match = /^Bearer (\S+)$/.exec(authorization);
            if (!match)
                throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
            try {
                const payload = await this.jwt.verifyAsync(match[1], {
                    secret: this.config.get('JWT_ACCESS_SECRET'),
                });
                if (typeof payload.sub !== 'string' ||
                    !/^[a-f0-9]{24}$/i.test(payload.sub))
                    throw new Error('invalid subject');
                req.user = {
                    userId: payload.sub,
                    email: payload.email,
                    role: payload.role,
                };
                req.chatOwner = payload.sub;
                return true;
            }
            catch {
                throw new UnauthorizedException('Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Hãy đăng nhập lại.');
            }
        }
        const secret = this.config.get('JWT_ACCESS_SECRET');
        if (!secret)
            throw new UnauthorizedException();
        const sign = (nonce) => createHmac('sha256', secret)
            .update('nextcode-chat-guest:' + nonce)
            .digest('hex');
        const cookie = typeof req.cookies?.nextcodeChatGuest === 'string'
            ? req.cookies.nextcodeChatGuest
            : '';
        const [nonce, signature] = cookie.split('.');
        const valid = !!nonce &&
            /^[a-f0-9]{48}$/.test(nonce) &&
            !!signature &&
            /^[a-f0-9]{64}$/.test(signature) &&
            timingSafeEqual(Buffer.from(sign(nonce), 'hex'), Buffer.from(signature, 'hex'));
        const value = valid ? nonce : randomBytes(24).toString('hex');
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
};
ChatIdentityGuard = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [JwtService,
        ConfigService])
], ChatIdentityGuard);
export { ChatIdentityGuard };
//# sourceMappingURL=chat.identity.guard.js.map