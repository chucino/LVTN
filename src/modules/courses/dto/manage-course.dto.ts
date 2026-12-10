import {
  ApiProperty,
  ApiPropertyOptional,
  PartialType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { COURSE_LEVELS } from '../../../common/constants/course-level.constant.js';
import {
  CourseStatus,
  CourseType,
} from '../../../common/constants/course.enum.js';
import { LOCAL_LESSON_FILE_URL_PATTERN } from '../../uploads/uploads.service.js';

const PLACEHOLDER_VIDEO = 'PLACEHOLDER_VIDEO';
export const LOCAL_COURSE_THUMBNAIL_PATTERN =
  /^\/public\/images\/courses\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/;
export const LOCAL_LESSON_VIDEO_PATTERN =
  /^\/public\/videos\/[a-zA-Z0-9_-]+\.(?:mp4|webm)$/;
export const LOCAL_LESSON_FILE_PATTERN = LOCAL_LESSON_FILE_URL_PATTERN;

const YOUTUBE_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
]);

export function extractYouTubeVideoId(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let candidateUrl = trimmed;
  if (/^<iframe\b/i.test(trimmed)) {
    if (!/^<iframe\b[^>]*>\s*<\/iframe>$/i.test(trimmed)) {
      return null;
    }
    const srcMatch = trimmed.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    candidateUrl = (srcMatch?.[1] ?? srcMatch?.[2] ?? '').trim();
    if (!candidateUrl) return null;
  }

  try {
    const parsed = new URL(candidateUrl);
    if (parsed.protocol !== 'https:' || !YOUTUBE_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    const embedMatch = parsed.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{11})(?:\/)?$/);
    return embedMatch?.[1] ?? null;
  } catch {
    return null;
  }
}

export function buildCanonicalYouTubeIframe(videoId: string): string {
  return `<iframe width="560" height="315" src="https://www.youtube.com/embed/${videoId}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}

export function isYouTubeIframeInput(raw: string): boolean {
  return typeof raw === 'string' && /^<iframe\b/i.test(raw.trim()) && extractYouTubeVideoId(raw) !== null;
}

export enum ManageCourseSort {
  UPDATED_DESC = 'updated_desc',
  NEWEST = 'newest',
  TITLE_ASC = 'title_asc',
}

export class ManageCourseQueryDto {
  @ApiPropertyOptional({ example: 'NestJS', maxLength: 100 })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  keyword?: string;

  @ApiPropertyOptional({ enum: CourseStatus })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;

  @ApiPropertyOptional({ enum: CourseType })
  @IsOptional()
  @IsEnum(CourseType)
  type?: CourseType;

  @ApiPropertyOptional({ example: '6650c1f6f2f4f6e4c8bfe124' })
  @IsOptional()
  @IsMongoId()
  categoryId?: string;

  @ApiPropertyOptional({ example: '6650c1f6f2f4f6e4c8bfe123', description: 'Chỉ áp dụng cho Admin' })
  @IsOptional()
  @IsMongoId()
  instructorId?: string;

  @ApiPropertyOptional({ enum: ManageCourseSort, default: ManageCourseSort.UPDATED_DESC })
  @IsOptional()
  @IsEnum(ManageCourseSort)
  sort = ManageCourseSort.UPDATED_DESC;

  @ApiPropertyOptional({ minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ minimum: 1, maximum: 50, default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 12;
}

export class CreateManageCourseDto {
  @ApiProperty({ example: 'REST API với NestJS', minLength: 1, maxLength: 150 })
  @IsString()
  @Length(1, 150)
  title!: string;

  @ApiProperty({ example: 'Xây dựng API bằng NestJS và TypeScript.', minLength: 1, maxLength: 5000 })
  @IsString()
  @Length(1, 5000)
  description!: string;

  @ApiProperty({ enum: CourseType, example: CourseType.PRO })
  @IsEnum(CourseType)
  type!: CourseType;

  @ApiProperty({ enum: COURSE_LEVELS, example: COURSE_LEVELS[1] })
  @IsIn(COURSE_LEVELS)
  level!: (typeof COURSE_LEVELS)[number];

  @ApiPropertyOptional({ example: '6650c1f6f2f4f6e4c8bfe124', nullable: true })
  @ValidateIf(
    (object: CreateManageCourseDto) =>
      object.categoryId !== undefined &&
      object.categoryId !== null &&
      object.categoryId !== '',
  )
  @IsMongoId()
  categoryId?: string | null;

  @ApiPropertyOptional({ example: 'Người đã có kiến thức TypeScript cơ bản.', maxLength: 1000 })
  @ValidateIf((object: CreateManageCourseDto) => object.targetAudience !== undefined)
  @IsString()
  @MaxLength(1000)
  targetAudience?: string;

  @ApiPropertyOptional({ type: [String], example: ['Tạo REST API có xác thực'], maxItems: 10 })
  @ValidateIf((object: CreateManageCourseDto) => object.learningOutcomes !== undefined)
  @IsArray()
  @IsString({ each: true })
  @MaxLength(200, { each: true })
  @ArrayMaxSize(10)
  learningOutcomes?: string[];

  @ApiPropertyOptional({ example: 'Đã cài Node.js và hiểu TypeScript.', maxLength: 1000 })
  @ValidateIf((object: CreateManageCourseDto) => object.requirements !== undefined)
  @IsString()
  @MaxLength(1000)
  requirements?: string;

  @ApiProperty({ example: 699000, minimum: 0, maximum: 100_000_000 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100_000_000)
  price!: number;

  @ApiPropertyOptional({ example: null, nullable: true, minimum: 0, maximum: 100_000_000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100_000_000)
  discountPrice?: number | null;

  @ApiPropertyOptional({
    example: '/public/images/courses/1730300000000-550e8400-e29b-41d4-a716-446655440000.webp',
    nullable: true,
    maxLength: 500,
    description: 'Đường dẫn ảnh đã tải lên (/public/images/courses/...) hoặc URL HTTPS',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @ValidateIf(
    (object: CreateManageCourseDto) =>
      typeof object.thumbnail === 'string' &&
      !LOCAL_COURSE_THUMBNAIL_PATTERN.test(object.thumbnail),
  )
  @IsUrl(
    { protocols: ['https'], require_protocol: true },
    {
      message:
        'Ảnh đại diện phải là đường dẫn ảnh đã tải lên (/public/images/courses/...) hoặc URL HTTPS hợp lệ',
    },
  )
  thumbnail?: string | null;

  @ApiPropertyOptional({
    example: '6650c1f6f2f4f6e4c8bfe123',
    description: 'Bắt buộc khi tạo khóa với vai trò Admin; giảng viên hiện tại được lấy từ JWT.',
  })
  @IsOptional()
  @IsMongoId()
  instructorId?: string;
}

export class UpdateManageCourseDto extends PartialType(CreateManageCourseDto, {
  skipNullProperties: false,
}) {}

export class RejectManageCourseDto {
  @ApiProperty({ example: 'Nội dung khóa học cần bổ sung thêm bài thực hành.', minLength: 10, maxLength: 500 })
  @IsString()
  @Length(10, 500)
  reason!: string;
}

export class CreateChapterDto {
  @ApiProperty({ example: 'Cấu trúc ứng dụng NestJS', minLength: 3, maxLength: 150 })
  @IsString()
  @Length(3, 150)
  title!: string;
}

export class UpdateChapterDto extends PartialType(CreateChapterDto, {
  skipNullProperties: false,
}) {}

export class ReorderChaptersDto {
  @ApiProperty({
    type: [String],
    example: ['6650c1f6f2f4f6e4c8bfe131', '6650c1f6f2f4f6e4c8bfe132'],
    description: 'Phải chứa đúng và đủ ID chương hiện có, không trùng lặp.',
  })
  @IsArray()
  @IsMongoId({ each: true })
  chapterIds!: string[];
}

export class CreateLessonDto {
  @ApiProperty({ example: '1.1 Tạo module đầu tiên', minLength: 3, maxLength: 150 })
  @IsString()
  @Length(3, 150)
  title!: string;

  @ApiPropertyOptional({
    example: '/public/videos/1730300000000-550e8400-e29b-41d4-a716-446655440000.mp4',
    description: `Tùy chọn. Mã nhúng <iframe> YouTube (khóa FREE), đường dẫn video đã tải lên (/public/videos/...), URL HTTPS, "${PLACEHOLDER_VIDEO}" hoặc chuỗi rỗng "".`,
    maxLength: 2000,
  })
  @ValidateIf((object: CreateLessonDto) => object.videoUrl !== undefined)
  @IsString()
  @MaxLength(2000)
  @ValidateIf(
    (object: CreateLessonDto) =>
      object.videoUrl !== undefined &&
      (typeof object.videoUrl !== 'string' ||
        (object.videoUrl.trim().length > 0 &&
          object.videoUrl !== PLACEHOLDER_VIDEO &&
          !LOCAL_LESSON_VIDEO_PATTERN.test(object.videoUrl) &&
          extractYouTubeVideoId(object.videoUrl) === null)),
  )
  @IsUrl(
    { protocols: ['https'], require_protocol: true },
    {
      message:
        'Video phải là mã nhúng <iframe> YouTube hợp lệ, đường dẫn video đã tải lên (/public/videos/...) hoặc URL HTTPS',
    },
  )
  videoUrl?: string;

  @ApiPropertyOptional({
    example: 420,
    minimum: 0,
    maximum: 36000,
    default: 0,
    description: 'Thời lượng tính bằng giây (0 nếu bài giảng không có video).',
  })
  @ValidateIf((object: CreateLessonDto) => object.duration !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(36000)
  duration?: number;

  @ApiPropertyOptional({
    example: 'Nội dung bài đọc lý thuyết chi tiết...',
    nullable: true,
    maxLength: 50000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50000)
  content?: string | null;

  @ApiPropertyOptional({
    example: '/public/files/1730300000000-550e8400-e29b-41d4-a716-446655440000.pdf',
    nullable: true,
    maxLength: 500,
    description: 'Đường dẫn file tài liệu bài giảng đã tải lên (/public/files/...)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @ValidateIf(
    (object: CreateLessonDto) =>
      typeof object.fileUrl === 'string' && object.fileUrl.trim().length > 0,
  )
  @Matches(LOCAL_LESSON_FILE_PATTERN, {
    message:
      'Tài liệu bài giảng phải là đường dẫn file đã tải lên (/public/files/...) với định dạng được hỗ trợ',
  })
  fileUrl?: string | null;

  @ApiPropertyOptional({
    example: 'tai-lieu-bai-1.pdf',
    nullable: true,
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  fileName?: string | null;

  @ApiPropertyOptional({ example: 'Ghi chú bài học', nullable: true, maxLength: 10000 })
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  note?: string | null;

  @ApiPropertyOptional({ example: 'Tóm tắt nội dung bài học', nullable: true, maxLength: 3000 })
  @IsOptional()
  @IsString()
  @MaxLength(3000)
  summary?: string | null;
}

export class UpdateLessonDto extends PartialType(CreateLessonDto, {
  skipNullProperties: false,
}) {}

export class ReorderLessonsDto {
  @ApiProperty({
    type: [String],
    example: ['6650c1f6f2f4f6e4c8bfe133', '6650c1f6f2f4f6e4c8bfe134'],
    description: 'Phải chứa đúng và đủ ID bài giảng hiện có, không trùng lặp.',
  })
  @IsArray()
  @IsMongoId({ each: true })
  lessonIds!: string[];
}

export class CreateQuizQuestionDto {
  @ApiProperty({ example: 'NestJS module dùng để làm gì?', minLength: 5, maxLength: 500 })
  @IsString()
  @Length(5, 500)
  content!: string;

  @ApiProperty({ type: [String], example: ['Đóng gói chức năng', 'Hiển thị giao diện'], minItems: 2, maxItems: 6 })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(6)
  @ArrayUnique()
  @IsString({ each: true })
  @Length(1, 200, { each: true })
  options!: string[];

  @ApiProperty({
    example: 0,
    minimum: 0,
    maximum: 5,
    description: 'Chỉ số đáp án đúng bắt đầu từ 0 (0-based), phải nhỏ hơn số options.',
  })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(5)
  correctOption!: number;

  @ApiProperty({ example: 'Module gom controller, provider và dependency.', minLength: 5, maxLength: 1000 })
  @IsString()
  @Length(5, 1000)
  explanation!: string;
}

export class UpdateQuizQuestionDto extends PartialType(
  CreateQuizQuestionDto,
  { skipNullProperties: false },
) {}

export class ManageCourseIdParamsDto {
  @IsMongoId()
  id!: string;
}

export class CourseParamsDto {
  @IsMongoId()
  courseId!: string;
}

export class ChapterParamsDto extends CourseParamsDto {
  @IsMongoId()
  chapterId!: string;
}

export class LessonParamsDto extends ChapterParamsDto {
  @IsMongoId()
  lessonId!: string;
}

export class QuizQuestionParamsDto extends LessonParamsDto {
  @IsMongoId()
  questionId!: string;
}
