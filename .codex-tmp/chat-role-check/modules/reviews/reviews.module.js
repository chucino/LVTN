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
import { Report, ReportSchema } from '../questions/schemas/report.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { ReviewsController } from './reviews.controller.js';
import { ReviewsService } from './reviews.service.js';
import { CourseReview, CourseReviewSchema, } from './schemas/course-review.schema.js';
let ReviewsModule = class ReviewsModule {
};
ReviewsModule = __decorate([
    Module({
        imports: [
            MongooseModule.forFeature([
                { name: CourseReview.name, schema: CourseReviewSchema },
                { name: Course.name, schema: CourseSchema },
                { name: Enrollment.name, schema: EnrollmentSchema },
                { name: User.name, schema: UserSchema },
                { name: Report.name, schema: ReportSchema },
            ]),
        ],
        controllers: [ReviewsController],
        providers: [ReviewsService],
        exports: [ReviewsService],
    })
], ReviewsModule);
export { ReviewsModule };
//# sourceMappingURL=reviews.module.js.map