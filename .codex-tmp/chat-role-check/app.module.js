var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChatModule } from './modules/chat/chat.module.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { MailModule } from './modules/mail/mail.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CoursesModule } from './modules/courses/courses.module.js';
import { UploadsModule } from './modules/uploads/uploads.module.js';
import { CertificatesModule } from './modules/certificates/certificates.module.js';
import { EnrollmentsModule } from './modules/enrollments/enrollments.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { QuestionsModule } from './modules/questions/questions.module.js';
import { ReviewsModule } from './modules/reviews/reviews.module.js';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { TransformInterceptor } from './common/interceptors/transform.interceptor.js';
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [
            ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            ThrottlerModule.forRootAsync({
                imports: [ConfigModule],
                useFactory: (config) => [
                    {
                        ttl: config.get('THROTTLE_TTL', 60000),
                        limit: Math.max(300, Number(config.get('THROTTLE_LIMIT', 300)) || 300),
                    },
                ],
                inject: [ConfigService],
            }),
            JwtModule.register({
                global: true,
            }),
            DatabaseModule,
            ChatModule,
            UsersModule,
            MailModule,
            AuthModule,
            CoursesModule,
            UploadsModule,
            CertificatesModule,
            EnrollmentsModule,
            OrdersModule,
            QuestionsModule,
            ReviewsModule,
        ],
        providers: [
            {
                provide: APP_GUARD,
                useClass: JwtAuthGuard,
            },
            {
                provide: APP_GUARD,
                useClass: ThrottlerGuard,
            },
            {
                provide: APP_FILTER,
                useClass: HttpExceptionFilter,
            },
            {
                provide: APP_INTERCEPTOR,
                useClass: TransformInterceptor,
            },
        ],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map