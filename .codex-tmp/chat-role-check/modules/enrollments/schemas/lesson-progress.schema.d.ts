import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { LessonStatus } from '../../../common/constants/learning.enum.js';
export type LessonProgressDocument = HydratedDocument<LessonProgress>;
export declare class LessonProgress {
    enrollmentId: Types.ObjectId;
    lessonId: Types.ObjectId;
    status: LessonStatus;
    lastPositionSec: number;
    watchedSeconds: number;
    watchedFully: boolean;
    quizPassed: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const LessonProgressSchema: MongooseSchema<LessonProgress, import("mongoose").Model<LessonProgress, any, any, any, any, any, LessonProgress & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    enrollmentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lessonId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<LessonStatus, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastPositionSec?: import("mongoose").SchemaDefinitionProperty<number, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    watchedSeconds?: import("mongoose").SchemaDefinitionProperty<number, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    watchedFully?: import("mongoose").SchemaDefinitionProperty<boolean, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    quizPassed?: import("mongoose").SchemaDefinitionProperty<boolean, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, LessonProgress, import("mongoose").Document<unknown, {}, LessonProgress, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonProgress & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, LessonProgress>;
