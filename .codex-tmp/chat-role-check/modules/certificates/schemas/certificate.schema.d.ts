import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { CertificateStatus } from '../../../common/constants/learning.enum.js';
export type CertificateDocument = HydratedDocument<Certificate>;
export declare class Certificate {
    certificateCode: string;
    studentId: Types.ObjectId;
    courseId: Types.ObjectId;
    issuedAt: Date;
    qrCode: string;
    fileUrl: string | null;
    status: CertificateStatus;
    createdAt: Date;
    updatedAt: Date;
}
export declare const CertificateSchema: MongooseSchema<Certificate, import("mongoose").Model<Certificate, any, any, any, any, any, Certificate & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    certificateCode?: import("mongoose").SchemaDefinitionProperty<string, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    studentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    courseId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    issuedAt?: import("mongoose").SchemaDefinitionProperty<Date, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    qrCode?: import("mongoose").SchemaDefinitionProperty<string, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fileUrl?: import("mongoose").SchemaDefinitionProperty<string | null, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<CertificateStatus, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, Certificate, import("mongoose").Document<unknown, {}, Certificate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Certificate & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Certificate>;
