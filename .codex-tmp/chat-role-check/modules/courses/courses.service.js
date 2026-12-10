var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CourseStatus } from '../../common/constants/course.enum.js';
import { CourseSort } from './dto/course-query.dto.js';
import { serializeCourseCard, serializeCourseDetail, } from './serializers/course.serializer.js';
import { Category } from './schemas/category.schema.js';
import { Course } from './schemas/course.schema.js';
import { recalculateCourseTotals } from './course-totals.js';
const courseCardProjection = {
    _id: 1,
    title: 1,
    thumbnail: { $ifNull: ['$thumbnail', null] },
    type: 1,
    level: 1,
    price: 1,
    discountPrice: { $ifNull: ['$discountPrice', null] },
    avgRating: 1,
    totalChapters: 1,
    totalLessons: 1,
    totalDuration: 1,
    instructor: {
        _id: '$instructor._id',
        fullName: '$instructor.fullName',
        avatar: { $ifNull: ['$instructor.avatar', null] },
    },
    category: {
        _id: '$category._id',
        name: '$category.name',
    },
};
const courseLookupStages = [
    {
        $lookup: {
            from: 'users',
            localField: 'instructorId',
            foreignField: '_id',
            pipeline: [{ $project: { fullName: 1, avatar: 1 } }],
            as: 'instructor',
        },
    },
    { $unwind: '$instructor' },
    {
        $lookup: {
            from: 'categories',
            localField: 'categoryId',
            foreignField: '_id',
            pipeline: [{ $project: { name: 1 } }],
            as: 'category',
        },
    },
    {
        $unwind: {
            path: '$category',
            preserveNullAndEmptyArrays: true,
        },
    },
    {
        $project: {
            ...courseCardProjection,
        },
    },
];
function escapeRegularExpression(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function sortFor(sort) {
    switch (sort) {
        case CourseSort.PRICE_ASC:
            return { effectivePrice: 1, createdAt: -1, _id: -1 };
        case CourseSort.PRICE_DESC:
            return { effectivePrice: -1, createdAt: -1, _id: -1 };
        case CourseSort.RATING_DESC:
            return { avgRating: -1, createdAt: -1, _id: -1 };
        default:
            return { createdAt: -1, _id: -1 };
    }
}
let CoursesService = class CoursesService {
    courseModel;
    categoryModel;
    constructor(courseModel, categoryModel) {
        this.courseModel = courseModel;
        this.categoryModel = categoryModel;
    }
    async getCategories() {
        const categories = await this.categoryModel
            .find({}, { _id: 1, name: 1 })
            .sort({ name: 1 })
            .lean()
            .exec();
        return categories.map((category) => ({
            id: category._id.toString(),
            name: category.name,
        }));
    }
    async getCourses(query) {
        if (query.minPrice !== undefined &&
            query.maxPrice !== undefined &&
            query.minPrice > query.maxPrice) {
            throw new BadRequestException('minPrice không được lớn hơn maxPrice');
        }
        const match = {
            status: CourseStatus.APPROVED,
        };
        if (query.keyword) {
            match.title = {
                $regex: escapeRegularExpression(query.keyword.trim()),
                $options: 'i',
            };
        }
        if (query.type)
            match.type = query.type;
        if (query.categoryId)
            match.categoryId = new Types.ObjectId(query.categoryId);
        if (query.level)
            match.level = query.level;
        if (query.minRating !== undefined) {
            match.avgRating = { $gte: query.minRating };
        }
        const pipeline = [{ $match: match }];
        if (query.minPrice !== undefined || query.maxPrice !== undefined) {
            pipeline.push({
                $addFields: {
                    effectivePrice: { $ifNull: ['$discountPrice', '$price'] },
                },
            });
            const priceRange = {};
            if (query.minPrice !== undefined)
                priceRange.$gte = query.minPrice;
            if (query.maxPrice !== undefined)
                priceRange.$lte = query.maxPrice;
            pipeline.push({ $match: { effectivePrice: priceRange } });
        }
        else {
            pipeline.push({
                $addFields: {
                    effectivePrice: { $ifNull: ['$discountPrice', '$price'] },
                },
            });
        }
        const offset = (query.page - 1) * query.limit;
        pipeline.push({
            $facet: {
                items: [
                    { $sort: sortFor(query.sort) },
                    { $skip: offset },
                    { $limit: query.limit },
                    ...courseLookupStages,
                ],
                totalCount: [{ $count: 'total' }],
            },
        });
        const [result] = await this.courseModel
            .aggregate(pipeline)
            .exec();
        const total = result?.totalCount[0]?.total ?? 0;
        return {
            items: (result?.items ?? []).map(serializeCourseCard),
            total,
            page: query.page,
            limit: query.limit,
            totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
        };
    }
    async getFeaturedCourses(query) {
        const pipeline = [
            { $match: { status: CourseStatus.APPROVED } },
            { $sort: { avgRating: -1, createdAt: -1, _id: -1 } },
            { $limit: query.limit },
            ...courseLookupStages,
        ];
        const courses = await this.courseModel
            .aggregate(pipeline)
            .exec();
        return courses.map(serializeCourseCard);
    }
    async getCourseById(id) {
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            throw new NotFoundException('Không tìm thấy khóa học');
        }
        const [course] = await this.courseModel
            .aggregate([
            {
                $match: {
                    _id: new Types.ObjectId(id),
                    status: CourseStatus.APPROVED,
                },
            },
            ...courseLookupStages.slice(0, 4),
            {
                $project: {
                    ...courseCardProjection,
                    description: 1,
                    targetAudience: 1,
                    learningOutcomes: 1,
                    requirements: 1,
                    chapters: {
                        $map: {
                            input: { $ifNull: ['$chapters', []] },
                            as: 'chapter',
                            in: {
                                _id: '$$chapter._id',
                                title: '$$chapter.title',
                                order: '$$chapter.order',
                                lessons: {
                                    $map: {
                                        input: { $ifNull: ['$$chapter.lessons', []] },
                                        as: 'lesson',
                                        in: {
                                            _id: '$$lesson._id',
                                            title: '$$lesson.title',
                                            order: '$$lesson.order',
                                            duration: '$$lesson.duration',
                                            hasQuiz: {
                                                $gt: [
                                                    {
                                                        $size: {
                                                            $ifNull: ['$$lesson.quizQuestions', []],
                                                        },
                                                    },
                                                    0,
                                                ],
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            { $limit: 1 },
        ])
            .exec();
        if (!course) {
            throw new NotFoundException('Không tìm thấy khóa học');
        }
        return serializeCourseDetail(course);
    }
    async recalculateTotals(courseId) {
        return recalculateCourseTotals(this.courseModel, courseId);
    }
};
CoursesService = __decorate([
    Injectable(),
    __param(0, InjectModel(Course.name)),
    __param(1, InjectModel(Category.name)),
    __metadata("design:paramtypes", [Model,
        Model])
], CoursesService);
export { CoursesService };
//# sourceMappingURL=courses.service.js.map