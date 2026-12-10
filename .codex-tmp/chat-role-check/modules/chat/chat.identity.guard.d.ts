import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
export interface ChatRequest extends Request {
    user?: CurrentUserData;
    chatOwner: string;
}
export declare class ChatIdentityGuard implements CanActivate {
    private readonly jwt;
    private readonly config;
    constructor(jwt: JwtService, config: ConfigService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
