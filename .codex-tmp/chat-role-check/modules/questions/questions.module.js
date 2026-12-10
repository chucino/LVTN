var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Course, CourseSchema } from '../courses/schemas/course.schema.js';
import { Enrollment, EnrollmentSchema, } from '../enrollments/schemas/enrollment.schema.js';
import { LessonProgress, LessonProgressSchema, } from '../enrollments/schemas/lesson-progress.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { CourseReview, CourseReviewSchema, } from '../reviews/schemas/course-review.schema.js';
import { RefreshToken, RefreshTokenSchema, } from '../auth/schemas/refresh-token.schema.js';
import { ManageReportsController, NotificationsController, QuestionsController, } from './questions.controller.js';
import { QuestionsService } from './questions.service.js';
import { LessonComment, LessonCommentSchema, } from './schemas/lesson-comment.schema.js';
import { Notification, NotificationSchema, } from './schemas/notification.schema.js';
import { Report, ReportSchema } from './schemas/report.schema.js';
let QuestionsModule = class QuestionsModule {
};
QuestionsModule = __decorate([
    Module({
        imports: [
            MongooseModule.forFeature([
                { name: LessonComment.name, schema: LessonCommentSchema },
                { name: Report.name, schema: ReportSchema },
                { name: Notification.name, schema: NotificationSchema },
                { name: Course.name, schema: CourseSchema },
                { name: Enrollment.name, schema: EnrollmentSchema },
                { name: LessonProgress.name, schema: LessonProgressSchema },
                { name: User.name, schema: UserSchema },
                { name: CourseReview.name, schema: CourseReviewSchema },
                { name: RefreshToken.name, schema: RefreshTokenSchema },
            ]),
        ],
        controllers: [
            QuestionsController,
            ManageReportsController,
            NotificationsController,
        ],
        providers: [QuestionsService],
        exports: [QuestionsService],
    })
], QuestionsModule);
export { QuestionsModule };
//# sourceMappingURL=questions.module.js.map