import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { CommentReport, CommentVisibilityStatus } from '../../questions/schemas/lesson-comment.schema.js';
export type CourseReviewDocument = HydratedDocument<CourseReview>;
export declare class CourseReview {
    courseId: Types.ObjectId;
    studentId: Types.ObjectId;
    rating: number;
    comment: string;
    hasComment: boolean;
    visibilityStatus: CommentVisibilityStatus;
    moderationNote: string | null;
    violationRecorded: boolean;
    reports: CommentReport[];
    createdAt: Date;
    updatedAt: Date;
}
export declare const CourseReviewSchema: MongooseSchema<CourseReview, import("mongoose").Model<CourseReview, any, any, any, any, any, CourseReview & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    courseId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    studentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    rating?: import("mongoose").SchemaDefinitionProperty<number, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    comment?: import("mongoose").SchemaDefinitionProperty<string, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    hasComment?: import("mongoose").SchemaDefinitionProperty<boolean, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    visibilityStatus?: import("mongoose").SchemaDefinitionProperty<CommentVisibilityStatus, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    moderationNote?: import("mongoose").SchemaDefinitionProperty<string | null, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    violationRecorded?: import("mongoose").SchemaDefinitionProperty<boolean, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reports?: import("mongoose").SchemaDefinitionProperty<CommentReport[], CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, CourseReview, import("mongoose").Document<unknown, {}, CourseReview, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CourseReview & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CourseReview>;
