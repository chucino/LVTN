import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { EnrollmentStatus } from '../../../common/constants/learning.enum.js';
export type EnrollmentDocument = HydratedDocument<Enrollment>;
export declare class Enrollment {
    studentId: Types.ObjectId;
    courseId: Types.ObjectId;
    enrolledAt: Date;
    progressPercent: number;
    status: EnrollmentStatus;
    completedAt: Date | null;
    lastLessonId: Types.ObjectId | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare const EnrollmentSchema: MongooseSchema<Enrollment, import("mongoose").Model<Enrollment, any, any, any, any, any, Enrollment & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    studentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    courseId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    enrolledAt?: import("mongoose").SchemaDefinitionProperty<Date, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    progressPercent?: import("mongoose").SchemaDefinitionProperty<number, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<EnrollmentStatus, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    completedAt?: import("mongoose").SchemaDefinitionProperty<Date | null, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastLessonId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, Enrollment, import("mongoose").Document<unknown, {}, Enrollment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Enrollment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Enrollment>;
