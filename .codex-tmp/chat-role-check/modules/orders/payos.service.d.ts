import { ConfigService } from '@nestjs/config';
export interface CreatePayosPaymentParams {
    orderCode: number;
    amount: number;
    description: string;
    returnUrl: string;
    cancelUrl: string;
    expiredAt?: number;
}
export interface PayosPaymentLinkResult {
    bin: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
    amount: number;
    description: string;
    orderCode: number;
    currency: string;
    paymentLinkId: string;
    status: string;
    checkoutUrl: string;
    qrCode: string;
    qrImageUrl: string;
}
export interface PayosTransactionItem {
    reference: string;
    amount: number;
    accountNumber: string;
    description: string;
    transactionDateTime: string;
    virtualAccountName?: string | null;
    virtualAccountNumber?: string | null;
    counterAccountBankId?: string | null;
    counterAccountBankName?: string | null;
    counterAccountName?: string | null;
    counterAccountNumber?: string | null;
}
export interface PayosPaymentLinkInfo {
    id: string;
    orderCode: number;
    amount: number;
    amountPaid: number;
    amountRemaining: number;
    status: 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED' | string;
    transactions: PayosTransactionItem[];
}
export declare function resolveBankNameFromBin(bin?: string | null): string;
export declare function buildVietQrImageUrl(params: {
    bin: string;
    accountNumber: string;
    amount: number;
    description: string;
    accountName?: string | null;
}): string;
export declare class PayosService {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService);
    private getCredentials;
    isConfigured(): boolean;
    createPaymentRequestSignature(params: {
        amount: number;
        cancelUrl: string;
        description: string;
        orderCode: number;
        returnUrl: string;
    }): string;
    verifyWebhookSignature(data: Record<string, unknown>, signature: string): boolean;
    createPaymentLink(params: CreatePayosPaymentParams): Promise<PayosPaymentLinkResult>;
    getPaymentLinkInfo(payosOrderCode: number): Promise<PayosPaymentLinkInfo | null>;
    cancelPaymentLink(payosOrderCode: number, cancellationReason?: string): Promise<void>;
}
