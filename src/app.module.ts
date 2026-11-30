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

@Module({
  imports: [
    // Quản lý biến môi trường toàn cục
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Giới hạn tần suất request chung cho toàn hệ thống (các route OTP/login có @Throttle chặt riêng)
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('THROTTLE_TTL', 60000),
          limit: Math.max(
            300,
            Number(config.get<number>('THROTTLE_LIMIT', 300)) || 300,
          ),
        },
      ],
      inject: [ConfigService],
    }),

    // JWT Module toàn cục phục vụ JwtAuthGuard và các module
    JwtModule.register({
      global: true,
    }),

    // Module cơ sở dữ liệu MongoDB
    DatabaseModule,

    // Các module nghiệp vụ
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
    // Guard JWT mặc định toàn cục cho toàn bộ hệ thống (dùng @Public() để mở)
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Guard Throttler toàn cục
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    // Exception filter tập trung
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // Interceptor chuẩn hóa format response
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
