import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export declare enum CommentReactionType {
    LIKE = "LIKE",
    LOVE = "LOVE",
    CARE = "CARE",
    HAHA = "HAHA",
    WOW = "WOW",
    SAD = "SAD",
    ANGRY = "ANGRY"
}
export declare enum CommentVisibilityStatus {
    VISIBLE = "VISIBLE",
    HIDDEN = "HIDDEN"
}
export declare class CommentReplyToUser {
    userId: Types.ObjectId;
    fullName: string;
}
export declare const CommentReplyToUserSchema: MongooseSchema<CommentReplyToUser, import("mongoose").Model<CommentReplyToUser, any, any, any, any, any, CommentReplyToUser & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CommentReplyToUser, import("mongoose").Document<unknown, {}, CommentReplyToUser, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CommentReplyToUser & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    userId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CommentReplyToUser, import("mongoose").Document<unknown, {}, CommentReplyToUser, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CommentReplyToUser & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fullName?: import("mongoose").SchemaDefinitionProperty<string, CommentReplyToUser, import("mongoose").Document<unknown, {}, CommentReplyToUser, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CommentReplyToUser & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CommentReplyToUser>;
export declare class CommentReaction {
    userId: Types.ObjectId;
    type: CommentReactionType;
}
export declare const CommentReactionSchema: MongooseSchema<CommentReaction, import("mongoose").Model<CommentReaction, any, any, any, any, any, CommentReaction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CommentReaction, import("mongoose").Document<unknown, {}, CommentReaction, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CommentReaction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    userId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CommentReaction, import("mongoose").Document<unknown, {}, CommentReaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CommentReaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    type?: import("mongoose").SchemaDefinitionProperty<CommentReactionType, CommentReaction, import("mongoose").Document<unknown, {}, CommentReaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CommentReaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CommentReaction>;
export declare class CommentReport {
    userId: Types.ObjectId;
    reason: string;
    createdAt: Date;
}
export declare const CommentReportSchema: MongooseSchema<CommentReport, import("mongoose").Model<CommentReport, any, any, any, any, any, CommentReport & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CommentReport, import("mongoose").Document<unknown, {}, CommentReport, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CommentReport & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    userId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CommentReport, import("mongoose").Document<unknown, {}, CommentReport, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CommentReport & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reason?: import("mongoose").SchemaDefinitionProperty<string, CommentReport, import("mongoose").Document<unknown, {}, CommentReport, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CommentReport & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, CommentReport, import("mongoose").Document<unknown, {}, CommentReport, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CommentReport & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CommentReport>;
export type LessonCommentDocument = HydratedDocument<LessonComment>;
export declare class LessonComment {
    courseId: Types.ObjectId;
    lessonId: Types.ObjectId;
    parentId: Types.ObjectId | null;
    replyToUser: CommentReplyToUser | null;
    authorId: Types.ObjectId;
    content: string;
    visibilityStatus: CommentVisibilityStatus;
    moderationNote: string | null;
    violationRecorded: boolean;
    reactions: CommentReaction[];
    reports: CommentReport[];
    createdAt: Date;
    updatedAt: Date;
}
export declare const LessonCommentSchema: MongooseSchema<LessonComment, import("mongoose").Model<LessonComment, any, any, any, any, any, LessonComment & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    courseId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lessonId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    parentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    replyToUser?: import("mongoose").SchemaDefinitionProperty<CommentReplyToUser | null, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    authorId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    content?: import("mongoose").SchemaDefinitionProperty<string, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    visibilityStatus?: import("mongoose").SchemaDefinitionProperty<CommentVisibilityStatus, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    moderationNote?: import("mongoose").SchemaDefinitionProperty<string | null, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    violationRecorded?: import("mongoose").SchemaDefinitionProperty<boolean, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reactions?: import("mongoose").SchemaDefinitionProperty<CommentReaction[], LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reports?: import("mongoose").SchemaDefinitionProperty<CommentReport[], LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: import("mongoose").SchemaDefinitionProperty<Date, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: import("mongoose").SchemaDefinitionProperty<Date, LessonComment, import("mongoose").Document<unknown, {}, LessonComment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LessonComment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, LessonComment>;
