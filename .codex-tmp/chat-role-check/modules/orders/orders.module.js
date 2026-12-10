var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { CouponsModule } from '../coupons/coupons.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { Course, CourseSchema } from '../courses/schemas/course.schema.js';
import { EnrollmentsModule } from '../enrollments/enrollments.module.js';
import { Enrollment, EnrollmentSchema, } from '../enrollments/schemas/enrollment.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { PayosService } from './payos.service.js';
import { Order, OrderSchema } from './schemas/order.schema.js';
import { PaymentTransaction, PaymentTransactionSchema, } from './schemas/payment-transaction.schema.js';
let OrdersModule = class OrdersModule {
};
OrdersModule = __decorate([
    Module({
        imports: [
            CouponsModule,
            EnrollmentsModule,
            MongooseModule.forFeature([
                { name: Order.name, schema: OrderSchema },
                { name: PaymentTransaction.name, schema: PaymentTransactionSchema },
                { name: Course.name, schema: CourseSchema },
                { name: User.name, schema: UserSchema },
                { name: Enrollment.name, schema: EnrollmentSchema },
            ]),
        ],
        controllers: [OrdersController],
        providers: [OrdersService, PayosService, RolesGuard],
        exports: [OrdersService, PayosService],
    })
], OrdersModule);
export { OrdersModule };
//# sourceMappingURL=orders.module.js.map