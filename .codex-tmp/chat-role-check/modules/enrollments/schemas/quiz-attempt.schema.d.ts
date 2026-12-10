import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export type QuizAttemptDocument = HydratedDocument<QuizAttempt>;
export declare class QuizAttempt {
    studentId: Types.ObjectId;
    questionId: Types.ObjectId;
    selectedOption: number;
    isCorrect: boolean;
    attemptedAt: Date;
}
export declare const QuizAttemptSchema: MongooseSchema<QuizAttempt, import("mongoose").Model<QuizAttempt, any, any, any, any, any, QuizAttempt & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, QuizAttempt, import("mongoose").Document<unknown, {}, QuizAttempt, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<QuizAttempt & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    studentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, QuizAttempt, import("mongoose").Document<unknown, {}, QuizAttempt, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<QuizAttempt & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    questionId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, QuizAttempt, import("mongoose").Document<unknown, {}, QuizAttempt, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<QuizAttempt & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    selectedOption?: import("mongoose").SchemaDefinitionProperty<number, QuizAttempt, import("mongoose").Document<unknown, {}, QuizAttempt, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<QuizAttempt & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isCorrect?: import("mongoose").SchemaDefinitionProperty<boolean, QuizAttempt, import("mongoose").Document<unknown, {}, QuizAttempt, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<QuizAttempt & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    attemptedAt?: import("mongoose").SchemaDefinitionProperty<Date, QuizAttempt, import("mongoose").Document<unknown, {}, QuizAttempt, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<QuizAttempt & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, QuizAttempt>;
