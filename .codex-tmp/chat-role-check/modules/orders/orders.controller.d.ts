import type { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { CancelOrderDto, CouponPreviewResponseDto, CreateOrderDto, ManageOrdersQueryDto, ManageOrdersResponseDto, MyOrdersQueryDto, MyOrdersResponseDto, MyOrderHistoryQueryDto, MyOrderHistoryResponseDto, OrderDetailResponseDto, PayosWebhookPayloadDto, ValidateCouponDto } from './dto/order.dto.js';
import { OrdersService } from './orders.service.js';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    previewCheckout(dto: ValidateCouponDto, user: CurrentUserData): Promise<CouponPreviewResponseDto>;
    createOrder(dto: CreateOrderDto, user: CurrentUserData): Promise<OrderDetailResponseDto>;
    getMyOrders(query: MyOrdersQueryDto, user: CurrentUserData): Promise<MyOrdersResponseDto>;
    getMyHistory(query: MyOrderHistoryQueryDto, user: CurrentUserData): Promise<MyOrderHistoryResponseDto>;
    getOrderById(id: string, user: CurrentUserData): Promise<OrderDetailResponseDto>;
    syncOrderPayment(id: string, user: CurrentUserData): Promise<OrderDetailResponseDto>;
    simulateOrderPayment(id: string, user: CurrentUserData): Promise<OrderDetailResponseDto>;
    cancelOrder(id: string, dto: CancelOrderDto, user: CurrentUserData): Promise<OrderDetailResponseDto>;
    handlePayosWebhook(payload: PayosWebhookPayloadDto): Promise<{
        success: boolean;
        message: string;
    }>;
    getManageOrders(query: ManageOrdersQueryDto): Promise<ManageOrdersResponseDto>;
    confirmOrderManually(id: string, user: CurrentUserData): Promise<OrderDetailResponseDto>;
}
