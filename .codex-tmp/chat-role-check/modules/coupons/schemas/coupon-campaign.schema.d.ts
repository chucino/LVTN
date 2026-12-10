import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export declare enum CampaignStatus {
    DRAFT = "DRAFT",
    ACTIVE = "ACTIVE",
    PAUSED = "PAUSED",
    ENDED = "ENDED"
}
export declare enum DiscountType {
    PERCENT = "PERCENT",
    FIXED = "FIXED"
}
export type CouponCampaignDocument = HydratedDocument<CouponCampaign>;
export declare class CouponCampaign {
    name: string;
    description: string;
    discountType: DiscountType;
    discountValue: number;
    maxDiscountAmount: number | null;
    minOrderAmount: number;
    applicableCourseIds: Types.ObjectId[];
    allowOnSaleCourses: boolean;
    startsAt: Date;
    endsAt: Date;
    perUserLimit: number;
    status: CampaignStatus;
    deletedAt: Date | null;
    deletedBy: Types.ObjectId | null;
    policyLocked: boolean;
    createdBy: Types.ObjectId;
    updatedBy: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
export declare const CouponCampaignSchema: MongooseSchema<CouponCampaign, import("mongoose").Model<CouponCampaign, any, any, any, any, any, CouponCampaign & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    discountType?: import("mongoose").SchemaDefinitionProperty<DiscountType, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    discountValue?: import("mongoose").SchemaDefinitionProperty<number, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    maxDiscountAmount?: import("mongoose").SchemaDefinitionProperty<number | null, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    minOrderAmount?: import("mongoose").SchemaDefinitionProperty<number, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    applicableCourseIds?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    allowOnSaleCourses?: import("mongoose").SchemaDefinitionProperty<boolean, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    startsAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    endsAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    perUserLimit?: import("mongoose").SchemaDefinitionProperty<number, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<CampaignStatus, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    deletedAt?: import("mongoose").SchemaDefinitionProperty<Date | null, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    deletedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    policyLocked?: import("mongoose").SchemaDefinitionProperty<boolean, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, CouponCampaign, import("mongoose").Document<unknown, {}, CouponCampaign, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CouponCampaign & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CouponCampaign>;
