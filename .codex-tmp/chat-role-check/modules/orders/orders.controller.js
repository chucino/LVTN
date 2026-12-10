var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CancelOrderDto, CouponPreviewResponseDto, CreateOrderDto, ManageOrdersQueryDto, ManageOrdersResponseDto, MyOrdersQueryDto, MyOrdersResponseDto, MyOrderHistoryQueryDto, MyOrderHistoryResponseDto, OrderDetailResponseDto, PayosWebhookPayloadDto, ValidateCouponDto, } from './dto/order.dto.js';
import { OrdersService } from './orders.service.js';
let OrdersController = class OrdersController {
    ordersService;
    constructor(ordersService) {
        this.ordersService = ordersService;
    }
    previewCheckout(dto, user) {
        return this.ordersService.previewCheckout(user.userId, dto);
    }
    createOrder(dto, user) {
        return this.ordersService.createOrder(user.userId, dto);
    }
    getMyOrders(query, user) {
        return this.ordersService.getMyOrders(user.userId, query);
    }
    getMyHistory(query, user) {
        return this.ordersService.getMyHistory(user.userId, query);
    }
    getOrderById(id, user) {
        return this.ordersService.getOrderByIdForUser(id, user);
    }
    syncOrderPayment(id, user) {
        return this.ordersService.syncOrderPayment(id, user);
    }
    simulateOrderPayment(id, user) {
        return this.ordersService.simulateOrderPayment(id, user);
    }
    cancelOrder(id, dto, user) {
        return this.ordersService.cancelOrder(id, user, dto);
    }
    handlePayosWebhook(payload) {
        return this.ordersService.handlePayosWebhook(payload);
    }
    getManageOrders(query) {
        return this.ordersService.getManageOrders(query);
    }
    confirmOrderManually(id, user) {
        return this.ordersService.confirmOrderManually(id, user);
    }
};
__decorate([
    Post('orders/preview'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Xem trước số tiền thanh toán khóa học Pro và kiểm tra mã giảm giá (tính toán tại Server)',
    }),
    ApiResponse({ status: 200, type: CouponPreviewResponseDto }),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ValidateCouponDto, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "previewCheckout", null);
__decorate([
    Post('orders'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
        summary: 'Tạo đơn hàng mua khóa học Pro và khởi tạo mã thanh toán VietQR qua cổng payOS',
    }),
    ApiResponse({ status: 201, type: OrderDetailResponseDto }),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateOrderDto, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "createOrder", null);
__decorate([
    Get('orders/my-orders'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT),
    ApiOperation({
        summary: 'Lấy danh sách đơn hàng và lịch sử giao dịch của học viên',
    }),
    ApiResponse({ status: 200, type: MyOrdersResponseDto }),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [MyOrdersQueryDto, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getMyOrders", null);
__decorate([
    Get('orders/my-history'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT),
    ApiOperation({
        summary: 'Tra cứu đơn hàng/giao dịch của học viên, phân trang và thống kê toàn bộ',
    }),
    ApiResponse({ status: 200, type: MyOrderHistoryResponseDto }),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [MyOrderHistoryQueryDto, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getMyHistory", null);
__decorate([
    Get('orders/:id'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.ADMIN, Role.ACCOUNTANT),
    ApiOperation({
        summary: 'Xem chi tiết đơn hàng và thông tin mã QR thanh toán (tự động đồng bộ trạng thái từ payOS)',
    }),
    ApiParam({ name: 'id', description: 'Mongo ObjectId của đơn hàng' }),
    ApiResponse({ status: 200, type: OrderDetailResponseDto }),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getOrderById", null);
__decorate([
    Post('orders/:id/sync-payment'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.ADMIN, Role.ACCOUNTANT),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Chủ động đồng bộ trạng thái thanh toán trực tiếp từ cổng payOS và tự động mở khóa học nếu đã thanh toán',
    }),
    ApiParam({ name: 'id', description: 'Mongo ObjectId của đơn hàng' }),
    ApiResponse({ status: 200, type: OrderDetailResponseDto }),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "syncOrderPayment", null);
__decorate([
    Post('orders/:id/simulate-payment'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.ADMIN, Role.ACCOUNTANT),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Giả lập thanh toán thành công (chỉ hoạt động khi PAYMENT_SIMULATION_ENABLED=true phục vụ demo luận văn)',
    }),
    ApiParam({ name: 'id', description: 'Mongo ObjectId của đơn hàng' }),
    ApiResponse({ status: 200, type: OrderDetailResponseDto }),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "simulateOrderPayment", null);
__decorate([
    Post('orders/:id/cancel'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.STUDENT, Role.ADMIN, Role.ACCOUNTANT),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Hủy đơn hàng đang chờ thanh toán và hủy link thanh toán trên payOS',
    }),
    ApiParam({ name: 'id', description: 'Mongo ObjectId của đơn hàng' }),
    ApiResponse({ status: 200, type: OrderDetailResponseDto }),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CancelOrderDto, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "cancelOrder", null);
__decorate([
    Post('payments/payos/webhook'),
    Public(),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Webhook nhận thông báo biến động số dư tự động từ cổng thanh toán payOS (xác thực HMAC-SHA256)',
    }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PayosWebhookPayloadDto]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "handlePayosWebhook", null);
__decorate([
    Get('manage/orders'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.ADMIN, Role.ACCOUNTANT),
    ApiOperation({
        summary: 'Admin / Kế toán xem danh sách đơn hàng và thống kê doanh thu',
    }),
    ApiResponse({ status: 200, type: ManageOrdersResponseDto }),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ManageOrdersQueryDto]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getManageOrders", null);
__decorate([
    Post('manage/orders/:id/confirm'),
    ApiBearerAuth(),
    UseGuards(RolesGuard),
    Roles(Role.ADMIN, Role.ACCOUNTANT),
    HttpCode(HttpStatus.OK),
    ApiOperation({
        summary: 'Admin / Kế toán xác nhận thanh toán thủ công cho đơn hàng và cấp quyền học khóa Pro',
    }),
    ApiParam({ name: 'id', description: 'Mongo ObjectId của đơn hàng' }),
    ApiResponse({ status: 200, type: OrderDetailResponseDto }),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "confirmOrderManually", null);
OrdersController = __decorate([
    ApiTags('Orders & Payments (payOS)'),
    Controller(),
    __metadata("design:paramtypes", [OrdersService])
], OrdersController);
export { OrdersController };
//# sourceMappingURL=orders.controller.js.map