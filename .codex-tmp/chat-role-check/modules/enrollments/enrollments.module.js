var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CertificatesModule } from '../certificates/certificates.module.js';
import { Course, CourseSchema } from '../courses/schemas/course.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { EnrollmentsController } from './enrollments.controller.js';
import { EnrollmentsService } from './enrollments.service.js';
import { Enrollment, EnrollmentSchema } from './schemas/enrollment.schema.js';
import { LessonProgress, LessonProgressSchema, } from './schemas/lesson-progress.schema.js';
import { QuizAttempt, QuizAttemptSchema, } from './schemas/quiz-attempt.schema.js';
let EnrollmentsModule = class EnrollmentsModule {
};
EnrollmentsModule = __decorate([
    Module({
        imports: [
            CertificatesModule,
            MongooseModule.forFeature([
                { name: Enrollment.name, schema: EnrollmentSchema },
                { name: LessonProgress.name, schema: LessonProgressSchema },
                { name: QuizAttempt.name, schema: QuizAttemptSchema },
                { name: Course.name, schema: CourseSchema },
                { name: User.name, schema: UserSchema },
            ]),
        ],
        controllers: [EnrollmentsController],
        providers: [EnrollmentsService, RolesGuard],
        exports: [EnrollmentsService],
    })
], EnrollmentsModule);
export { EnrollmentsModule };
//# sourceMappingURL=enrollments.module.js.map