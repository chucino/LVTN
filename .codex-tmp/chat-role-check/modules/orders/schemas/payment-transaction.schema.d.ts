import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export type PaymentTransactionDocument = HydratedDocument<PaymentTransaction>;
export declare class PaymentTransaction {
    orderId: Types.ObjectId;
    orderCode: string;
    payosOrderCode: number;
    studentId: Types.ObjectId;
    courseId: Types.ObjectId;
    amount: number;
    reference: string;
    provider: 'PAYOS' | 'SIMULATION' | 'MANUAL';
    status: 'SUCCESS' | 'IGNORED' | 'FAILED';
    counterAccountBankId: string | null;
    counterAccountName: string | null;
    counterAccountNumber: string | null;
    transactionDateTime: string | null;
    rawPayload: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}
export declare const PaymentTransactionSchema: MongooseSchema<PaymentTransaction, import("mongoose").Model<PaymentTransaction, any, any, any, any, any, PaymentTransaction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    orderId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    orderCode?: import("mongoose").SchemaDefinitionProperty<string, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    payosOrderCode?: import("mongoose").SchemaDefinitionProperty<number, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    studentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    courseId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amount?: import("mongoose").SchemaDefinitionProperty<number, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reference?: import("mongoose").SchemaDefinitionProperty<string, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    provider?: import("mongoose").SchemaDefinitionProperty<"SIMULATION" | "MANUAL" | "PAYOS", PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<"SUCCESS" | "IGNORED" | "FAILED", PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    counterAccountBankId?: import("mongoose").SchemaDefinitionProperty<string | null, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    counterAccountName?: import("mongoose").SchemaDefinitionProperty<string | null, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    counterAccountNumber?: import("mongoose").SchemaDefinitionProperty<string | null, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    transactionDateTime?: import("mongoose").SchemaDefinitionProperty<string | null, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    rawPayload?: import("mongoose").SchemaDefinitionProperty<Record<string, unknown>, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, PaymentTransaction, import("mongoose").Document<unknown, {}, PaymentTransaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentTransaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, PaymentTransaction>;
