import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export declare enum RedemptionStatus {
    RESERVED = "RESERVED",
    USED = "USED",
    RELEASED = "RELEASED"
}
export type CouponRedemptionDocument = HydratedDocument<CouponRedemption>;
export declare class CouponRedemption {
    campaignId: Types.ObjectId;
    couponId: Types.ObjectId;
    userId: Types.ObjectId;
    orderId: Types.ObjectId;
    discountAmount: number;
    status: RedemptionStatus;
    active: boolean;
    couponSlot: number;
    userSlot: number;
    reservedAt: Date;
    reservationExpiresAt: Date;
    usedAt: Date | null;
    releasedAt: Date | null;
    releaseReason: string | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare const CouponRedemptionSchema: MongooseSchema<CouponRedemption, import("mongoose").Model<CouponRedemption, any, any, any, any, any, CouponRedemption & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    campaignId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    couponId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    userId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    orderId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    discountAmount?: import("mongoose").SchemaDefinitionProperty<number, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<RedemptionStatus, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    active?: import("mongoose").SchemaDefinitionProperty<boolean, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    couponSlot?: import("mongoose").SchemaDefinitionProperty<number, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    userSlot?: import("mongoose").SchemaDefinitionProperty<number, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reservedAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reservationExpiresAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    usedAt?: import("mongoose").SchemaDefinitionProperty<Date | null, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    releasedAt?: import("mongoose").SchemaDefinitionProperty<Date | null, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    releaseReason?: import("mongoose").SchemaDefinitionProperty<string | null, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponRedemption, import("mongoose").Document<unknown, {}, CouponRedemption, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponRedemption & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CouponRedemption>;
