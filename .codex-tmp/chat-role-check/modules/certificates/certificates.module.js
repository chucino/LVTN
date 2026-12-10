var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { Course, CourseSchema } from '../courses/schemas/course.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { CertificatesController } from './certificates.controller.js';
import { CertificatesService } from './certificates.service.js';
import { Certificate, CertificateSchema, } from './schemas/certificate.schema.js';
let CertificatesModule = class CertificatesModule {
};
CertificatesModule = __decorate([
    Module({
        imports: [
            MongooseModule.forFeature([
                { name: Certificate.name, schema: CertificateSchema },
                { name: Course.name, schema: CourseSchema },
                { name: User.name, schema: UserSchema },
            ]),
        ],
        controllers: [CertificatesController],
        providers: [CertificatesService, RolesGuard],
        exports: [CertificatesService],
    })
], CertificatesModule);
export { CertificatesModule };
//# sourceMappingURL=certificates.module.js.map