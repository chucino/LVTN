var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Category, CategorySchema } from './schemas/category.schema.js';
import { Course, CourseSchema } from './schemas/course.schema.js';
import { CoursesController } from './courses.controller.js';
import { CoursesService } from './courses.service.js';
import { CourseManageController } from './course-manage.controller.js';
import { CourseManageService } from './course-manage.service.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { UsersModule } from '../users/users.module.js';
import { UploadsModule } from '../uploads/uploads.module.js';
let CoursesModule = class CoursesModule {
};
CoursesModule = __decorate([
    Module({
        imports: [
            UsersModule,
            UploadsModule,
            MongooseModule.forFeature([
                { name: Category.name, schema: CategorySchema },
                { name: Course.name, schema: CourseSchema },
            ]),
        ],
        controllers: [CoursesController, CourseManageController],
        providers: [CoursesService, CourseManageService, RolesGuard],
        exports: [CoursesService],
    })
], CoursesModule);
export { CoursesModule };
//# sourceMappingURL=courses.module.js.map