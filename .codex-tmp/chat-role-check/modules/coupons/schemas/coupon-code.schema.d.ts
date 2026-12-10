import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export declare enum CouponCodeStatus {
    ACTIVE = "ACTIVE",
    DISABLED = "DISABLED"
}
export type CouponCodeDocument = HydratedDocument<CouponCode>;
export declare class CouponCode {
    campaignId: Types.ObjectId;
    code: string;
    usageLimit: number;
    assignedUserId: Types.ObjectId | null;
    isPublic: boolean;
    startsAt: Date | null;
    endsAt: Date | null;
    status: CouponCodeStatus;
    deletedAt: Date | null;
    deletedBy: Types.ObjectId | null;
    createdBy: Types.ObjectId;
    updatedBy: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
export declare const CouponCodeSchema: MongooseSchema<CouponCode, import("mongoose").Model<CouponCode, any, any, any, any, any, CouponCode & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    campaignId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    code?: import("mongoose").SchemaDefinitionProperty<string, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    usageLimit?: import("mongoose").SchemaDefinitionProperty<number, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    assignedUserId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isPublic?: import("mongoose").SchemaDefinitionProperty<boolean, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    startsAt?: import("mongoose").SchemaDefinitionProperty<Date | null, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    endsAt?: import("mongoose").SchemaDefinitionProperty<Date | null, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<CouponCodeStatus, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    deletedAt?: import("mongoose").SchemaDefinitionProperty<Date | null, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    deletedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponCode, import("mongoose").Document<unknown, {}, CouponCode, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCode & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CouponCode>;
