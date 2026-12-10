import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model, PipelineStage, Types } from 'mongoose';
import { Role } from '../../common/constants/roles.enum.js';
import {
  CourseStatus,
  CourseType,
} from '../../common/constants/course.enum.js';
import { UsersService } from '../users/users.service.js';
import { UploadsService } from '../uploads/uploads.service.js';
import { Enrollment } from '../enrollments/schemas/enrollment.schema.js';
import { Order } from '../orders/schemas/order.schema.js';
import { Certificate } from '../certificates/schemas/certificate.schema.js';
import {
  CreateChapterDto,
  CreateLessonDto,
  CreateManageCourseDto,
  CreateQuizQuestionDto,
  ManageCourseQueryDto,
  ManageCourseSort,
  RejectManageCourseDto,
  ReorderChaptersDto,
  ReorderLessonsDto,
  UpdateChapterDto,
  UpdateLessonDto,
  UpdateManageCourseDto,
  UpdateQuizQuestionDto,
  buildCanonicalYouTubeIframe,
  extractYouTubeVideoId,
} from './dto/manage-course.dto.js';
import {
  ManageCourseDetailDto,
  ManageCourseListDto,
  ManageInstructorOptionDto,
} from './dto/manage-course-response.dto.js';
import { recalculateCourseTotals } from './course-totals.js';
import { getCourseReadiness } from './manage-course-readiness.js';
import {
  ManageCourseActor,
  ManageCourseAggregateRecord,
  ManageCourseItemAggregateRecord,
  serializeManageCourseDetail,
  serializeManageCourseItem,
} from './manage-course.serializer.js';
import { Category } from './schemas/category.schema.js';
import { Chapter, Course, Lesson } from './schemas/course.schema.js';

interface ManageCourseListAggregate {
  items: ManageCourseItemAggregateRecord[];
  totalCount: Array<{ total: number }>;
}

const instructorLookup: PipelineStage.FacetPipelineStage[] = [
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
];

function escapeRegularExpression(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function idString(id: Types.ObjectId | string): string {
  return (typeof id === 'string' ? id : id.toString()).toLowerCase();
}

function assertRole(actor: ManageCourseActor): void {
  if (actor.role !== Role.ADMIN && actor.role !== Role.INSTRUCTOR) {
    throw new ForbiddenException('Chỉ giảng viên hoặc quản trị viên được quản lý khóa học');
  }
  if (
    actor.role === Role.INSTRUCTOR &&
    !Types.ObjectId.isValid(actor.userId)
  ) {
    throw new ForbiddenException('Thông tin giảng viên không hợp lệ');
  }
}

function assertPricing(type: CourseType, price: number, discountPrice: number | null): void {
  if (type === CourseType.FREE && (price !== 0 || discountPrice !== null)) {
    throw new BadRequestException('Khóa học FREE phải có giá bằng 0 và không có giá ưu đãi');
  }
  if (type === CourseType.PRO) {
    if (price <= 0) {
      throw new BadRequestException('Khóa học PRO phải có giá lớn hơn 0');
    }
    if (
      discountPrice !== null &&
      (discountPrice <= 0 || discountPrice >= price)
    ) {
      throw new BadRequestException('Giá ưu đãi phải lớn hơn 0 và thấp hơn giá gốc');
    }
  }
}

function assertNoQuizNotesForFree(
  type: CourseType,
  fields: { note?: string | null; summary?: string | null },
): void {
  if (
    type === CourseType.FREE &&
    (fields.note !== undefined || fields.summary !== undefined)
  ) {
    throw new BadRequestException('Ghi chép và tóm tắt chỉ được dùng cho khóa học PRO');
  }
}

function normalizeLessonVideoForCourse(
  type: CourseType,
  rawVideoUrl?: string | null,
): string {
  const trimmed = (rawVideoUrl ?? '').trim();
  if (!trimmed) return '';
  const isIframe = /^<iframe\b/i.test(trimmed);
  const youtubeId = extractYouTubeVideoId(trimmed);
  if (isIframe) {
    if (!youtubeId) {
      throw new BadRequestException('Mã nhúng <iframe> YouTube không hợp lệ');
    }
    if (type === CourseType.PRO) {
      throw new BadRequestException(
        'Khóa học PRO chỉ sử dụng video tải lên hệ thống, không dùng mã nhúng YouTube',
      );
    }
    return buildCanonicalYouTubeIframe(youtubeId);
  }
  return trimmed;
}

@Injectable()
export class CourseManageService {
  constructor(
    @InjectModel(Course.name)
    private readonly courseModel: Model<Course>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<Category>,
    private readonly usersService: UsersService,
    @Optional()
    private readonly uploadsService?: UploadsService,
    @Optional()
    @InjectModel(Enrollment.name)
    private readonly enrollmentModel?: Model<Enrollment>,
    @Optional()
    @InjectModel(Order.name)
    private readonly orderModel?: Model<Order>,
    @Optional()
    @InjectModel(Certificate.name)
    private readonly certificateModel?: Model<Certificate>,
  ) {}

  async listCourses(
    query: ManageCourseQueryDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseListDto> {
    assertRole(actor);
    const match: Record<string, unknown> = {};

    if (query.keyword) {
      match.title = {
        $regex: escapeRegularExpression(query.keyword.trim()),
        $options: 'i',
      };
    }
    if (query.status) match.status = query.status;
    if (query.type) match.type = query.type;
    if (query.categoryId) match.categoryId = new Types.ObjectId(query.categoryId);
    if (actor.role === Role.INSTRUCTOR) {
      match.instructorId = new Types.ObjectId(actor.userId);
    } else if (query.instructorId) {
      match.instructorId = new Types.ObjectId(query.instructorId);
    }

    const sort: Record<string, 1 | -1> =
      query.sort === ManageCourseSort.NEWEST
        ? { createdAt: -1 as const, _id: -1 as const }
        : query.sort === ManageCourseSort.TITLE_ASC
          ? { title: 1 as const, _id: 1 as const }
          : { updatedAt: -1 as const, createdAt: -1 as const, _id: -1 as const };
    const offset = (query.page - 1) * query.limit;
    const [result] = await this.courseModel
      .aggregate<ManageCourseListAggregate>([
        { $match: match },
        {
          $facet: {
            items: [
              { $sort: sort },
              { $skip: offset },
              { $limit: query.limit },
              {
                $project: {
                  _id: 1,
                  title: 1,
                  thumbnail: 1,
                  type: 1,
                  level: 1,
                  price: 1,
                  discountPrice: 1,
                  avgRating: 1,
                  totalChapters: 1,
                  totalLessons: 1,
                  totalDuration: 1,
                  status: 1,
                  rejectReason: 1,
                  createdAt: 1,
                  updatedAt: 1,
                  instructorId: 1,
                  categoryId: 1,
                },
              },
              ...instructorLookup,
              {
                $lookup: {
                  from: 'enrollments',
                  localField: '_id',
                  foreignField: 'courseId',
                  as: 'enrollmentDocs',
                },
              },
              {
                $addFields: {
                  totalStudents: { $size: '$enrollmentDocs' },
                },
              },
              {
                $project: {
                  enrollmentDocs: 0,
                },
              },
            ],
            totalCount: [{ $count: 'total' }],
          },
        },
      ])
      .exec();
    const total = result?.totalCount[0]?.total ?? 0;

    return {
      items: (result?.items ?? []).map((course) =>
        serializeManageCourseItem(course, actor),
      ),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
    };
  }

  async getActiveInstructors(
    actor: ManageCourseActor,
  ): Promise<ManageInstructorOptionDto[]> {
    assertRole(actor);
    if (actor.role !== Role.ADMIN) {
      throw new ForbiddenException('Chỉ quản trị viên được xem danh sách giảng viên');
    }
    return this.usersService.findActiveInstructors();
  }

  async createCourse(
    input: CreateManageCourseDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    assertRole(actor);
    assertPricing(input.type, input.price, input.discountPrice ?? null);
    const normalizedCategoryId = input.categoryId?.trim() || null;
    if (normalizedCategoryId) {
      await this.assertCategoryExists(normalizedCategoryId);
    }

    if (actor.role !== Role.ADMIN) {
      throw new ForbiddenException('Chỉ quản trị viên mới có quyền tạo khóa học nền');
    }
    let instructorId = actor.userId;
    if (actor.role === Role.ADMIN) {
      if (!input.instructorId) {
        throw new BadRequestException('Quản trị viên phải chọn giảng viên cho khóa học');
      }
      if (!(await this.usersService.isActiveInstructor(input.instructorId))) {
        throw new BadRequestException('Giảng viên không tồn tại hoặc không ở trạng thái hoạt động');
      }
      instructorId = input.instructorId;
    }

    const cleanedOutcomes = (input.learningOutcomes ?? [])
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const course = await this.courseModel.create({
      title: input.title.trim(),
      description: input.description.trim(),
      type: input.type,
      level: input.level,
      categoryId: normalizedCategoryId ? new Types.ObjectId(normalizedCategoryId) : null,
      instructorId: new Types.ObjectId(instructorId),
      targetAudience: (input.targetAudience ?? '').trim(),
      learningOutcomes: cleanedOutcomes,
      requirements: (input.requirements ?? '').trim(),
      price: input.price,
      discountPrice: input.discountPrice ?? null,
      thumbnail: input.thumbnail ?? null,
      status: CourseStatus.DRAFT,
      rejectReason: null,
      chapters: [],
    });
    return this.getCourse(course._id.toString(), actor);
  }

  async getCourse(
    id: string,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findCourseForActor(id, actor);
    const [aggregateCourse] = await this.courseModel
      .aggregate<ManageCourseAggregateRecord>([
        { $match: { _id: course._id } },
        ...instructorLookup,
        {
          $lookup: {
            from: 'enrollments',
            localField: '_id',
            foreignField: 'courseId',
            as: 'enrollmentDocs',
          },
        },
        {
          $addFields: {
            totalStudents: { $size: '$enrollmentDocs' },
          },
        },
        {
          $project: {
            enrollmentDocs: 0,
          },
        },
      ])
      .exec();

    if (!aggregateCourse) {
      throw new NotFoundException('Không tìm thấy khóa học');
    }
    return serializeManageCourseDetail(aggregateCourse, actor);
  }

  async updateCourse(
    id: string,
    input: UpdateManageCourseDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    if (actor.role !== Role.ADMIN) {
      throw new ForbiddenException(
        'Chỉ quản trị viên mới có quyền chỉnh sửa thông tin khóa học nền',
      );
    }
    const course = await this.findEditableCourse(id, actor);
    const nextType = input.type ?? course.type;
    if (actor.role !== Role.ADMIN) {
      throw new ForbiddenException(
        'Chỉ quản trị viên mới có quyền chỉnh sửa thông tin khóa học nền',
      );
    }
    let nextPrice = input.price ?? course.price;
    let nextDiscountPrice =
      input.discountPrice === undefined
        ? course.discountPrice
        : input.discountPrice;

    if (input.type !== undefined && input.type !== course.type) {
      if (course.status !== CourseStatus.DRAFT) {
        throw new ConflictException('Chỉ được đổi loại khóa học khi khóa đang ở trạng thái nháp');
      }
      if (nextType === CourseType.FREE) {
        nextPrice = 0;
        nextDiscountPrice = null;
      } else if (input.price === undefined || input.price <= 0) {
        throw new BadRequestException('Khi đổi sang PRO, request phải kèm giá lớn hơn 0');
      }
    }
    assertPricing(nextType, nextPrice, nextDiscountPrice ?? null);

    if (input.categoryId !== undefined) {
      const normalizedCategoryId = input.categoryId?.trim() || null;
      if (normalizedCategoryId) {
        await this.assertCategoryExists(normalizedCategoryId);
        course.categoryId = new Types.ObjectId(normalizedCategoryId);
      } else {
        course.categoryId = null;
      }
    }
    if (input.instructorId !== undefined) {
      if (!(await this.usersService.isActiveInstructor(input.instructorId))) {
        throw new BadRequestException(
          'Giảng viên không tồn tại hoặc không ở trạng thái hoạt động',
        );
      }
      course.instructorId = new Types.ObjectId(input.instructorId);
    }
    if (input.title !== undefined) course.title = input.title.trim();
    if (input.description !== undefined) course.description = input.description.trim();
    if (input.type !== undefined) course.type = input.type;
    if (input.level !== undefined) course.level = input.level;
    if (input.targetAudience !== undefined) {
      course.targetAudience = input.targetAudience.trim();
    }
    if (input.learningOutcomes !== undefined) {
      course.learningOutcomes = input.learningOutcomes
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
    if (input.requirements !== undefined) {
      course.requirements = input.requirements.trim();
    }
    if (input.price !== undefined || nextType === CourseType.FREE) {
      course.price = nextPrice;
    }
    if (input.discountPrice !== undefined || nextType === CourseType.FREE) {
      course.discountPrice = nextDiscountPrice ?? null;
    }
    const previousThumbnail = course.thumbnail;
    if (input.thumbnail !== undefined) course.thumbnail = input.thumbnail;

    if (input.type !== undefined && nextType === CourseType.FREE) {
      for (const chapter of course.chapters) {
        for (const lesson of chapter.lessons) {
          lesson.note = null;
          lesson.summary = null;
        }
      }
    }

    await course.save();
    if (
      input.thumbnail !== undefined &&
      previousThumbnail &&
      previousThumbnail !== course.thumbnail
    ) {
      await this.uploadsService?.deleteLocalFile(previousThumbnail);
    }
    return this.getCourse(id, actor);
  }

  async deleteCourse(
    id: string,
    actor: ManageCourseActor,
  ): Promise<{ message: string }> {
    const course = await this.findCourseForActor(id, actor);
    this.assertCanDelete(course, actor);
    const filter: Record<string, unknown> = {
      _id: course._id,
      status: course.status,
    };
    if (actor.role === Role.INSTRUCTOR) {
      filter.instructorId = new Types.ObjectId(actor.userId);
    }

    const [hasEnrollment, hasOrder, hasCertificate] = await Promise.all([
      this.enrollmentModel?.exists({ courseId: course._id }).exec() ??
        Promise.resolve(null),
      this.orderModel?.exists({ courseId: course._id }).exec() ??
        Promise.resolve(null),
      this.certificateModel?.exists({ courseId: course._id }).exec() ??
        Promise.resolve(null),
    ]);

    if (hasEnrollment || hasOrder || hasCertificate) {
      throw new ConflictException(
        'Không thể xóa khóa học đã có học viên đăng ký, đơn hàng hoặc chứng chỉ. Vui lòng giữ khóa học ở trạng thái Đã ẩn (HIDDEN) để ngừng tuyển sinh mà vẫn bảo toàn dữ liệu học viên.',
      );
    }

    const result = await this.courseModel.deleteOne(filter).exec();
    if (result.deletedCount !== 1) {
      throw new ConflictException('Trạng thái khóa học đã thay đổi; vui lòng tải lại');
    }
    await this.uploadsService?.deleteLocalFile(course.thumbnail);
    const lessonAssets = course.chapters.flatMap((chapter) =>
      chapter.lessons.flatMap((lesson) => [lesson.videoUrl, lesson.fileUrl]),
    );
    await Promise.all(
      lessonAssets.map((assetUrl) => this.uploadsService?.deleteLocalFile(assetUrl)),
    );
    return { message: 'Đã xóa khóa học' };
  }

  async submitCourse(id: string, actor: ManageCourseActor): Promise<ManageCourseDetailDto> {
    return this.transitionCourse(id, actor, 'submit');
  }

  async withdrawCourse(id: string, actor: ManageCourseActor): Promise<ManageCourseDetailDto> {
    return this.transitionCourse(id, actor, 'withdraw');
  }

  async approveCourse(id: string, actor: ManageCourseActor): Promise<ManageCourseDetailDto> {
    return this.transitionCourse(id, actor, 'approve');
  }

  async rejectCourse(
    id: string,
    input: RejectManageCourseDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    return this.transitionCourse(id, actor, 'reject', input.reason.trim());
  }

  async hideCourse(id: string, actor: ManageCourseActor): Promise<ManageCourseDetailDto> {
    return this.transitionCourse(id, actor, 'hide');
  }

  async addChapter(
    courseId: string,
    input: CreateChapterDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findEditableCourse(courseId, actor);
    if (course.chapters.length >= 50) {
      throw new BadRequestException('Mỗi khóa học được có tối đa 50 chương');
    }
    course.chapters.push({
      _id: new Types.ObjectId(),
      title: input.title,
      order: course.chapters.length + 1,
      lessons: [],
    });
    return this.saveAndReturn(course, actor, true);
  }

  async updateChapter(
    courseId: string,
    chapterId: string,
    input: UpdateChapterDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    if (input.title === undefined) {
      throw new BadRequestException('Cần cung cấp tên chương để cập nhật');
    }
    const course = await this.findEditableCourse(courseId, actor);
    const chapter = this.findChapter(course, chapterId);
    chapter.title = input.title;
    return this.saveAndReturn(course, actor);
  }

  async deleteChapter(
    courseId: string,
    chapterId: string,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findEditableCourse(courseId, actor);
    const chapterIndex = course.chapters.findIndex(
      (chapter) => idString(chapter._id) === chapterId.toLowerCase(),
    );
    if (chapterIndex < 0) throw new NotFoundException('Không tìm thấy chương');
    const deletedAssets =
      course.chapters[chapterIndex]?.lessons.flatMap((lesson) => [
        lesson.videoUrl,
        lesson.fileUrl,
      ]) ?? [];
    course.chapters.splice(chapterIndex, 1);
    await Promise.all(
      deletedAssets.map((assetUrl) => this.uploadsService?.deleteLocalFile(assetUrl)),
    );
    course.chapters.forEach((chapter, index) => {
      chapter.order = index + 1;
    });
    return this.saveAndReturn(course, actor, true);
  }

  async reorderChapters(
    courseId: string,
    input: ReorderChaptersDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findEditableCourse(courseId, actor);
    this.assertExactReorder(
      course.chapters.map((chapter) => idString(chapter._id)),
      input.chapterIds,
      'chương',
    );
    const byId = new Map(
      course.chapters.map((chapter) => [idString(chapter._id), chapter]),
    );
    course.chapters = input.chapterIds.map((id, index) => {
      const chapter = byId.get(id.toLowerCase());
      if (!chapter) throw new BadRequestException('Danh sách chương không hợp lệ');
      chapter.order = index + 1;
      return chapter;
    });
    return this.saveAndReturn(course, actor, true);
  }

  async addLesson(
    courseId: string,
    chapterId: string,
    input: CreateLessonDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findEditableCourse(courseId, actor);
    assertNoQuizNotesForFree(course.type, input);
    const chapter = this.findChapter(course, chapterId);
    if (chapter.lessons.length >= 50) {
      throw new BadRequestException('Mỗi chương được có tối đa 50 bài giảng');
    }
    const normalizedVideoUrl = normalizeLessonVideoForCourse(
      course.type,
      input.videoUrl,
    );
    const duration = normalizedVideoUrl ? (input.duration ?? 0) : 0;
    if (normalizedVideoUrl && duration < 1) {
      throw new BadRequestException(
        'Bài giảng có video phải có thời lượng tối thiểu 1 giây',
      );
    }
    chapter.lessons.push({
      _id: new Types.ObjectId(),
      title: input.title,
      order: chapter.lessons.length + 1,
      videoUrl: normalizedVideoUrl,
      duration,
      content: input.content?.trim() ? input.content.trim() : null,
      fileUrl: input.fileUrl?.trim() ? input.fileUrl.trim() : null,
      fileName: input.fileName?.trim() ? input.fileName.trim() : null,
      note: input.note ?? null,
      summary: input.summary ?? null,
      quizQuestions: [],
      hasQuiz: false,
    });
    return this.saveAndReturn(course, actor, true);
  }

  async updateLesson(
    courseId: string,
    chapterId: string,
    lessonId: string,
    input: UpdateLessonDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    if (Object.values(input).every((value) => value === undefined)) {
      throw new BadRequestException('Cần cung cấp ít nhất một trường để cập nhật bài giảng');
    }
    const course = await this.findEditableCourse(courseId, actor);
    assertNoQuizNotesForFree(course.type, input);
    const lesson = this.findLesson(course, chapterId, lessonId);
    if (input.title !== undefined) lesson.title = input.title;
    const previousVideoUrl = lesson.videoUrl;
    const previousFileUrl = lesson.fileUrl;
    if (input.videoUrl !== undefined) {
      lesson.videoUrl = normalizeLessonVideoForCourse(course.type, input.videoUrl);
    }
    if (!lesson.videoUrl) {
      lesson.duration = 0;
    } else if (input.duration !== undefined) {
      if (input.duration < 1) {
        throw new BadRequestException(
          'Bài giảng có video phải có thời lượng tối thiểu 1 giây',
        );
      }
      lesson.duration = input.duration;
    }
    if (input.content !== undefined) {
      lesson.content = input.content?.trim() ? input.content.trim() : null;
    }
    if (input.fileUrl !== undefined) {
      lesson.fileUrl = input.fileUrl?.trim() ? input.fileUrl.trim() : null;
    }
    if (input.fileName !== undefined) {
      lesson.fileName = input.fileName?.trim() ? input.fileName.trim() : null;
    }
    if (input.note !== undefined) lesson.note = input.note;
    if (input.summary !== undefined) lesson.summary = input.summary;
    const shouldRecalculate =
      input.duration !== undefined || input.videoUrl !== undefined;
    const updatedCourse = await this.saveAndReturn(
      course,
      actor,
      shouldRecalculate,
    );
    if (
      input.videoUrl !== undefined &&
      previousVideoUrl &&
      previousVideoUrl !== lesson.videoUrl
    ) {
      await this.uploadsService?.deleteLocalFile(previousVideoUrl);
    }
    if (
      input.fileUrl !== undefined &&
      previousFileUrl &&
      previousFileUrl !== lesson.fileUrl
    ) {
      await this.uploadsService?.deleteLocalFile(previousFileUrl);
    }
    return updatedCourse;
  }

  async deleteLesson(
    courseId: string,
    chapterId: string,
    lessonId: string,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findEditableCourse(courseId, actor);
    const chapter = this.findChapter(course, chapterId);
    const lessonIndex = chapter.lessons.findIndex(
      (lesson) => idString(lesson._id) === lessonId.toLowerCase(),
    );
    if (lessonIndex < 0) throw new NotFoundException('Không tìm thấy bài giảng');
    const deletedVideoUrl = chapter.lessons[lessonIndex]?.videoUrl;
    const deletedFileUrl = chapter.lessons[lessonIndex]?.fileUrl;
    chapter.lessons.splice(lessonIndex, 1);
    await Promise.all([
      this.uploadsService?.deleteLocalFile(deletedVideoUrl),
      this.uploadsService?.deleteLocalFile(deletedFileUrl),
    ]);
    chapter.lessons.forEach((lesson, index) => {
      lesson.order = index + 1;
    });
    return this.saveAndReturn(course, actor, true);
  }

  async reorderLessons(
    courseId: string,
    chapterId: string,
    input: ReorderLessonsDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findEditableCourse(courseId, actor);
    const chapter = this.findChapter(course, chapterId);
    this.assertExactReorder(
      chapter.lessons.map((lesson) => idString(lesson._id)),
      input.lessonIds,
      'bài giảng',
    );
    const byId = new Map(
      chapter.lessons.map((lesson) => [idString(lesson._id), lesson]),
    );
    chapter.lessons = input.lessonIds.map((id, index) => {
      const lesson = byId.get(id.toLowerCase());
      if (!lesson) throw new BadRequestException('Danh sách bài giảng không hợp lệ');
      lesson.order = index + 1;
      return lesson;
    });
    return this.saveAndReturn(course, actor, true);
  }

  async addQuizQuestion(
    courseId: string,
    chapterId: string,
    lessonId: string,
    input: CreateQuizQuestionDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findEditableCourse(courseId, actor);
    const lesson = this.findLesson(course, chapterId, lessonId);
    const quizQuestions = lesson.quizQuestions ?? [];
    if (quizQuestions.length >= 10) {
      throw new BadRequestException('Mỗi bài giảng được có tối đa 10 câu trắc nghiệm');
    }
    this.assertValidQuestion(input);
    quizQuestions.push({
      _id: new Types.ObjectId(),
      content: input.content,
      options: [...input.options],
      correctOption: input.correctOption,
      explanation: input.explanation,
    });
    lesson.quizQuestions = quizQuestions;
    lesson.hasQuiz = quizQuestions.length > 0;
    return this.saveAndReturn(course, actor);
  }

  async updateQuizQuestion(
    courseId: string,
    chapterId: string,
    lessonId: string,
    questionId: string,
    input: UpdateQuizQuestionDto,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    if (Object.values(input).every((value) => value === undefined)) {
      throw new BadRequestException('Cần cung cấp ít nhất một trường để cập nhật câu hỏi');
    }
    const course = await this.findEditableCourse(courseId, actor);
    const lesson = this.findLesson(course, chapterId, lessonId);
    const quizQuestions = lesson.quizQuestions ?? [];
    const question = quizQuestions.find(
      (item) => idString(item._id) === questionId.toLowerCase(),
    );
    if (!question) throw new NotFoundException('Không tìm thấy câu trắc nghiệm');

    const updatedQuestion = {
      content: input.content ?? question.content,
      options: input.options ?? question.options,
      correctOption: input.correctOption ?? question.correctOption,
      explanation: input.explanation ?? question.explanation,
    };
    this.assertValidQuestion(updatedQuestion);
    question.content = updatedQuestion.content;
    question.options = [...updatedQuestion.options];
    question.correctOption = updatedQuestion.correctOption;
    question.explanation = updatedQuestion.explanation;
    return this.saveAndReturn(course, actor);
  }

  async deleteQuizQuestion(
    courseId: string,
    chapterId: string,
    lessonId: string,
    questionId: string,
    actor: ManageCourseActor,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findEditableCourse(courseId, actor);
    const lesson = this.findLesson(course, chapterId, lessonId);
    const quizQuestions = lesson.quizQuestions ?? [];
    const questionIndex = quizQuestions.findIndex(
      (question) => idString(question._id) === questionId.toLowerCase(),
    );
    if (questionIndex < 0) {
      throw new NotFoundException('Không tìm thấy câu trắc nghiệm');
    }
    quizQuestions.splice(questionIndex, 1);
    lesson.quizQuestions = quizQuestions;
    lesson.hasQuiz = quizQuestions.length > 0;
    return this.saveAndReturn(course, actor);
  }

  private async transitionCourse(
    id: string,
    actor: ManageCourseActor,
    action: 'submit' | 'withdraw' | 'approve' | 'reject' | 'hide',
    rejectReason?: string,
  ): Promise<ManageCourseDetailDto> {
    const course = await this.findCourseForActor(id, actor);
    const isAdmin = actor.role === Role.ADMIN;
    const transition = {
      submit: {
        from: [CourseStatus.DRAFT],
        to: CourseStatus.PENDING,
        allowed: isAdmin || actor.role === Role.INSTRUCTOR,
      },
      withdraw: {
        from: [CourseStatus.PENDING],
        to: CourseStatus.DRAFT,
        allowed: isAdmin || actor.role === Role.INSTRUCTOR,
      },
      approve: {
        from: [CourseStatus.PENDING, CourseStatus.HIDDEN],
        to: CourseStatus.APPROVED,
        allowed: isAdmin,
      },
      reject: {
        from: [CourseStatus.PENDING],
        to: CourseStatus.DRAFT,
        allowed: isAdmin,
      },
      hide: {
        from: [CourseStatus.APPROVED],
        to: CourseStatus.HIDDEN,
        allowed: isAdmin,
      },
    }[action];

    if (!transition.allowed) {
      throw new ForbiddenException('Bạn không có quyền thực hiện hành động này');
    }
    if (!transition.from.includes(course.status)) {
      throw new ConflictException(
        `Không thể ${this.actionLabel(action)} khóa học từ trạng thái ${course.status}`,
      );
    }
    if (action === 'submit' || action === 'approve') {
      const readiness = getCourseReadiness(course);
      if (!readiness.ready) {
        throw new BadRequestException({
          message: 'Khóa học chưa đủ điều kiện gửi duyệt',
          issues: readiness.issues,
          warnings: readiness.warnings,
          readiness,
        });
      }
    }
    if (
      action === 'reject' &&
      (!rejectReason || rejectReason.length < 10 || rejectReason.length > 500)
    ) {
      throw new BadRequestException('Lý do từ chối phải có từ 10 đến 500 ký tự');
    }

    const update: Record<string, unknown> = { status: transition.to };
    if (action === 'submit' || action === 'approve') update.rejectReason = null;
    if (action === 'reject') update.rejectReason = rejectReason;
    const changed = await this.courseModel
      .findOneAndUpdate(
        { _id: course._id, status: course.status },
        { $set: update },
        { new: true, runValidators: true },
      )
      .exec();
    if (!changed) {
      throw new ConflictException('Trạng thái khóa học đã thay đổi; vui lòng tải lại');
    }
    return this.getCourse(id, actor);
  }

  private actionLabel(action: string): string {
    const labels: Record<string, string> = {
      submit: 'gửi duyệt',
      withdraw: 'thu hồi',
      approve: 'duyệt',
      reject: 'từ chối',
      hide: 'ẩn',
    };
    return labels[action] ?? action;
  }

  private async findCourseForActor(id: string, actor: ManageCourseActor) {
    assertRole(actor);
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      throw new NotFoundException('Không tìm thấy khóa học');
    }
    const course = await this.courseModel.findById(id).exec();
    if (!course) throw new NotFoundException('Không tìm thấy khóa học');
    if (
      actor.role === Role.INSTRUCTOR &&
      idString(course.instructorId) !== actor.userId.toLowerCase()
    ) {
      throw new ForbiddenException('Bạn không có quyền truy cập khóa học của giảng viên khác');
    }
    return course;
  }

  private async findEditableCourse(id: string, actor: ManageCourseActor) {
    const course = await this.findCourseForActor(id, actor);
    if (
      actor.role === Role.INSTRUCTOR &&
      course.status !== CourseStatus.DRAFT &&
      course.status !== CourseStatus.APPROVED
    ) {
      throw new ConflictException(
        `Giảng viên không được chỉnh sửa khóa học ở trạng thái ${course.status}`,
      );
    }
    return course;
  }

  private assertCanDelete(course: Course, actor: ManageCourseActor): void {
    if (actor.role !== Role.ADMIN) {
      throw new ForbiddenException('Chỉ quản trị viên mới có quyền xóa khóa học');
    }
    const allowed =
      course.status === CourseStatus.DRAFT ||
      (actor.role === Role.ADMIN && course.status === CourseStatus.HIDDEN);
    if (!allowed) {
      throw new ConflictException(
        'Chỉ được xóa khóa nháp; quản trị viên có thể xóa khóa đang ẩn',
      );
    }
  }

  private async assertCategoryExists(categoryId: string): Promise<void> {
    if (!(await this.categoryModel.exists({ _id: categoryId }).exec())) {
      throw new BadRequestException('Danh mục khóa học không tồn tại');
    }
  }

  private async saveAndReturn(
    course: HydratedDocument<Course>,
    actor: ManageCourseActor,
    recalculate = false,
  ): Promise<ManageCourseDetailDto> {
    await course.save();
    if (
      actor.role === Role.INSTRUCTOR &&
      course.status === CourseStatus.APPROVED
    ) {
      course.status = CourseStatus.DRAFT;
      await course.save();
    }
    if (recalculate) {
      await recalculateCourseTotals(this.courseModel, course._id);
    }
    return this.getCourse(course._id.toString(), actor);
  }

  private findChapter(course: HydratedDocument<Course>, chapterId: string): Chapter {
    const chapter = course.chapters.find(
      (item) => idString(item._id) === chapterId.toLowerCase(),
    );
    if (!chapter) throw new NotFoundException('Không tìm thấy chương');
    return chapter;
  }

  private findLesson(
    course: HydratedDocument<Course>,
    chapterId: string,
    lessonId: string,
  ): Lesson {
    const chapter = this.findChapter(course, chapterId);
    const lesson = chapter.lessons.find(
      (item) => idString(item._id) === lessonId.toLowerCase(),
    );
    if (!lesson) throw new NotFoundException('Không tìm thấy bài giảng');
    return lesson;
  }

  private assertExactReorder(
    currentIds: string[],
    requestedIds: string[],
    label: string,
  ): void {
    const normalizedRequested = new Set(
      requestedIds.map((id) => id.toLowerCase()),
    );
    if (
      normalizedRequested.size !== requestedIds.length ||
      requestedIds.length !== currentIds.length ||
      currentIds.some((id) => !normalizedRequested.has(id.toLowerCase()))
    ) {
      throw new BadRequestException(
        `Danh sách sắp xếp phải chứa đúng và đủ các ${label} hiện có, không trùng lặp`,
      );
    }
  }

  private assertValidQuestion(question: {
    content: string;
    options: string[];
    correctOption: number;
    explanation: string;
  }): void {
    if (
      question.options.length < 2 ||
      question.options.length > 6 ||
      new Set(question.options).size !== question.options.length
    ) {
      throw new BadRequestException(
        'Câu trắc nghiệm cần từ 2 đến 6 đáp án không trùng nhau',
      );
    }
    if (
      !Number.isInteger(question.correctOption) ||
      question.correctOption < 0 ||
      question.correctOption >= question.options.length
    ) {
      throw new BadRequestException(
        'correctOption phải là chỉ số 0-based nằm trong options',
      );
    }
  }
}
