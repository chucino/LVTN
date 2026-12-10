var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional, PartialType, } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsEnum, IsIn, IsInt, IsMongoId, IsOptional, IsString, IsUrl, Length, Matches, Max, MaxLength, Min, ValidateIf, } from 'class-validator';
import { COURSE_LEVELS } from '../../../common/constants/course-level.constant.js';
import { CourseStatus, CourseType, } from '../../../common/constants/course.enum.js';
const PLACEHOLDER_VIDEO = 'PLACEHOLDER_VIDEO';
export const LOCAL_COURSE_THUMBNAIL_PATTERN = /^\/public\/images\/courses\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/;
export const LOCAL_LESSON_VIDEO_PATTERN = /^\/public\/videos\/[a-zA-Z0-9_-]+\.(?:mp4|webm)$/;
export const LOCAL_LESSON_FILE_PATTERN = /^\/public\/files\/[a-zA-Z0-9_-]+\.(?:pdf|docx|txt|md)$/;
const YOUTUBE_HOSTS = new Set([
    'www.youtube.com',
    'youtube.com',
    'www.youtube-nocookie.com',
    'youtube-nocookie.com',
]);
export function extractYouTubeVideoId(raw) {
    if (typeof raw !== 'string')
        return null;
    const trimmed = raw.trim();
    if (!trimmed)
        return null;
    let candidateUrl = trimmed;
    if (/^<iframe\b/i.test(trimmed)) {
        if (!/^<iframe\b[^>]*>\s*<\/iframe>$/i.test(trimmed)) {
            return null;
        }
        const srcMatch = trimmed.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
        candidateUrl = (srcMatch?.[1] ?? srcMatch?.[2] ?? '').trim();
        if (!candidateUrl)
            return null;
    }
    try {
        const parsed = new URL(candidateUrl);
        if (parsed.protocol !== 'https:' || !YOUTUBE_HOSTS.has(parsed.hostname.toLowerCase())) {
            return null;
        }
        const embedMatch = parsed.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{11})(?:\/)?$/);
        return embedMatch?.[1] ?? null;
    }
    catch {
        return null;
    }
}
export function buildCanonicalYouTubeIframe(videoId) {
    return `<iframe width="560" height="315" src="https://www.youtube.com/embed/${videoId}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}
export function isYouTubeIframeInput(raw) {
    return typeof raw === 'string' && /^<iframe\b/i.test(raw.trim()) && extractYouTubeVideoId(raw) !== null;
}
export var ManageCourseSort;
(function (ManageCourseSort) {
    ManageCourseSort["UPDATED_DESC"] = "updated_desc";
    ManageCourseSort["NEWEST"] = "newest";
    ManageCourseSort["TITLE_ASC"] = "title_asc";
})(ManageCourseSort || (ManageCourseSort = {}));
export class ManageCourseQueryDto {
    keyword;
    status;
    type;
    categoryId;
    instructorId;
    sort = ManageCourseSort.UPDATED_DESC;
    page = 1;
    limit = 12;
}
__decorate([
    ApiPropertyOptional({ example: 'NestJS', maxLength: 100 }),
    IsOptional(),
    IsString(),
    Length(1, 100),
    __metadata("design:type", String)
], ManageCourseQueryDto.prototype, "keyword", void 0);
__decorate([
    ApiPropertyOptional({ enum: CourseStatus }),
    IsOptional(),
    IsEnum(CourseStatus),
    __metadata("design:type", String)
], ManageCourseQueryDto.prototype, "status", void 0);
__decorate([
    ApiPropertyOptional({ enum: CourseType }),
    IsOptional(),
    IsEnum(CourseType),
    __metadata("design:type", String)
], ManageCourseQueryDto.prototype, "type", void 0);
__decorate([
    ApiPropertyOptional({ example: '6650c1f6f2f4f6e4c8bfe124' }),
    IsOptional(),
    IsMongoId(),
    __metadata("design:type", String)
], ManageCourseQueryDto.prototype, "categoryId", void 0);
__decorate([
    ApiPropertyOptional({ example: '6650c1f6f2f4f6e4c8bfe123', description: 'Chỉ áp dụng cho Admin' }),
    IsOptional(),
    IsMongoId(),
    __metadata("design:type", String)
], ManageCourseQueryDto.prototype, "instructorId", void 0);
__decorate([
    ApiPropertyOptional({ enum: ManageCourseSort, default: ManageCourseSort.UPDATED_DESC }),
    IsOptional(),
    IsEnum(ManageCourseSort),
    __metadata("design:type", Object)
], ManageCourseQueryDto.prototype, "sort", void 0);
__decorate([
    ApiPropertyOptional({ minimum: 1, default: 1 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Object)
], ManageCourseQueryDto.prototype, "page", void 0);
__decorate([
    ApiPropertyOptional({ minimum: 1, maximum: 50, default: 12 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(50),
    __metadata("design:type", Object)
], ManageCourseQueryDto.prototype, "limit", void 0);
export class CreateManageCourseDto {
    title;
    description;
    type;
    level;
    categoryId;
    targetAudience;
    learningOutcomes;
    requirements;
    price;
    discountPrice;
    thumbnail;
    instructorId;
}
__decorate([
    ApiProperty({ example: 'REST API với NestJS', minLength: 1, maxLength: 150 }),
    IsString(),
    Length(1, 150),
    __metadata("design:type", String)
], CreateManageCourseDto.prototype, "title", void 0);
__decorate([
    ApiProperty({ example: 'Xây dựng API bằng NestJS và TypeScript.', minLength: 1, maxLength: 5000 }),
    IsString(),
    Length(1, 5000),
    __metadata("design:type", String)
], CreateManageCourseDto.prototype, "description", void 0);
__decorate([
    ApiProperty({ enum: CourseType, example: CourseType.PRO }),
    IsEnum(CourseType),
    __metadata("design:type", String)
], CreateManageCourseDto.prototype, "type", void 0);
__decorate([
    ApiProperty({ enum: COURSE_LEVELS, example: COURSE_LEVELS[1] }),
    IsIn(COURSE_LEVELS),
    __metadata("design:type", Object)
], CreateManageCourseDto.prototype, "level", void 0);
__decorate([
    ApiPropertyOptional({ example: '6650c1f6f2f4f6e4c8bfe124', nullable: true }),
    ValidateIf((object) => object.categoryId !== undefined &&
        object.categoryId !== null &&
        object.categoryId !== ''),
    IsMongoId(),
    __metadata("design:type", Object)
], CreateManageCourseDto.prototype, "categoryId", void 0);
__decorate([
    ApiPropertyOptional({ example: 'Người đã có kiến thức TypeScript cơ bản.', maxLength: 1000 }),
    ValidateIf((object) => object.targetAudience !== undefined),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], CreateManageCourseDto.prototype, "targetAudience", void 0);
__decorate([
    ApiPropertyOptional({ type: [String], example: ['Tạo REST API có xác thực'], maxItems: 10 }),
    ValidateIf((object) => object.learningOutcomes !== undefined),
    IsArray(),
    IsString({ each: true }),
    MaxLength(200, { each: true }),
    ArrayMaxSize(10),
    __metadata("design:type", Array)
], CreateManageCourseDto.prototype, "learningOutcomes", void 0);
__decorate([
    ApiPropertyOptional({ example: 'Đã cài Node.js và hiểu TypeScript.', maxLength: 1000 }),
    ValidateIf((object) => object.requirements !== undefined),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], CreateManageCourseDto.prototype, "requirements", void 0);
__decorate([
    ApiProperty({ example: 699000, minimum: 0, maximum: 100_000_000 }),
    Type(() => Number),
    IsInt(),
    Min(0),
    Max(100_000_000),
    __metadata("design:type", Number)
], CreateManageCourseDto.prototype, "price", void 0);
__decorate([
    ApiPropertyOptional({ example: null, nullable: true, minimum: 0, maximum: 100_000_000 }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(0),
    Max(100_000_000),
    __metadata("design:type", Object)
], CreateManageCourseDto.prototype, "discountPrice", void 0);
__decorate([
    ApiPropertyOptional({
        example: '/public/images/courses/1730300000000-550e8400-e29b-41d4-a716-446655440000.webp',
        nullable: true,
        maxLength: 500,
        description: 'Đường dẫn ảnh đã tải lên (/public/images/courses/...) hoặc URL HTTPS',
    }),
    IsOptional(),
    IsString(),
    MaxLength(500),
    ValidateIf((object) => typeof object.thumbnail === 'string' &&
        !LOCAL_COURSE_THUMBNAIL_PATTERN.test(object.thumbnail)),
    IsUrl({ protocols: ['https'], require_protocol: true }, {
        message: 'Ảnh đại diện phải là đường dẫn ảnh đã tải lên (/public/images/courses/...) hoặc URL HTTPS hợp lệ',
    }),
    __metadata("design:type", Object)
], CreateManageCourseDto.prototype, "thumbnail", void 0);
__decorate([
    ApiPropertyOptional({
        example: '6650c1f6f2f4f6e4c8bfe123',
        description: 'Bắt buộc khi tạo khóa với vai trò Admin; giảng viên hiện tại được lấy từ JWT.',
    }),
    IsOptional(),
    IsMongoId(),
    __metadata("design:type", String)
], CreateManageCourseDto.prototype, "instructorId", void 0);
export class UpdateManageCourseDto extends PartialType(CreateManageCourseDto, {
    skipNullProperties: false,
}) {
}
export class RejectManageCourseDto {
    reason;
}
__decorate([
    ApiProperty({ example: 'Nội dung khóa học cần bổ sung thêm bài thực hành.', minLength: 10, maxLength: 500 }),
    IsString(),
    Length(10, 500),
    __metadata("design:type", String)
], RejectManageCourseDto.prototype, "reason", void 0);
export class CreateChapterDto {
    title;
}
__decorate([
    ApiProperty({ example: 'Cấu trúc ứng dụng NestJS', minLength: 3, maxLength: 150 }),
    IsString(),
    Length(3, 150),
    __metadata("design:type", String)
], CreateChapterDto.prototype, "title", void 0);
export class UpdateChapterDto extends PartialType(CreateChapterDto, {
    skipNullProperties: false,
}) {
}
export class ReorderChaptersDto {
    chapterIds;
}
__decorate([
    ApiProperty({
        type: [String],
        example: ['6650c1f6f2f4f6e4c8bfe131', '6650c1f6f2f4f6e4c8bfe132'],
        description: 'Phải chứa đúng và đủ ID chương hiện có, không trùng lặp.',
    }),
    IsArray(),
    IsMongoId({ each: true }),
    __metadata("design:type", Array)
], ReorderChaptersDto.prototype, "chapterIds", void 0);
export class CreateLessonDto {
    title;
    videoUrl;
    duration;
    content;
    fileUrl;
    fileName;
    note;
    summary;
}
__decorate([
    ApiProperty({ example: '1.1 Tạo module đầu tiên', minLength: 3, maxLength: 150 }),
    IsString(),
    Length(3, 150),
    __metadata("design:type", String)
], CreateLessonDto.prototype, "title", void 0);
__decorate([
    ApiPropertyOptional({
        example: '/public/videos/1730300000000-550e8400-e29b-41d4-a716-446655440000.mp4',
        description: `Tùy chọn. Mã nhúng <iframe> YouTube (khóa FREE), đường dẫn video đã tải lên (/public/videos/...), URL HTTPS, "${PLACEHOLDER_VIDEO}" hoặc chuỗi rỗng "".`,
        maxLength: 2000,
    }),
    ValidateIf((object) => object.videoUrl !== undefined),
    IsString(),
    MaxLength(2000),
    ValidateIf((object) => object.videoUrl !== undefined &&
        (typeof object.videoUrl !== 'string' ||
            (object.videoUrl.trim().length > 0 &&
                object.videoUrl !== PLACEHOLDER_VIDEO &&
                !LOCAL_LESSON_VIDEO_PATTERN.test(object.videoUrl) &&
                extractYouTubeVideoId(object.videoUrl) === null))),
    IsUrl({ protocols: ['https'], require_protocol: true }, {
        message: 'Video phải là mã nhúng <iframe> YouTube hợp lệ, đường dẫn video đã tải lên (/public/videos/...) hoặc URL HTTPS',
    }),
    __metadata("design:type", String)
], CreateLessonDto.prototype, "videoUrl", void 0);
__decorate([
    ApiPropertyOptional({
        example: 420,
        minimum: 0,
        maximum: 36000,
        default: 0,
        description: 'Thời lượng tính bằng giây (0 nếu bài giảng không có video).',
    }),
    ValidateIf((object) => object.duration !== undefined),
    Type(() => Number),
    IsInt(),
    Min(0),
    Max(36000),
    __metadata("design:type", Number)
], CreateLessonDto.prototype, "duration", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'Nội dung bài đọc lý thuyết chi tiết...',
        nullable: true,
        maxLength: 50000,
    }),
    IsOptional(),
    IsString(),
    MaxLength(50000),
    __metadata("design:type", Object)
], CreateLessonDto.prototype, "content", void 0);
__decorate([
    ApiPropertyOptional({
        example: '/public/files/1730300000000-550e8400-e29b-41d4-a716-446655440000.pdf',
        nullable: true,
        maxLength: 500,
        description: 'Đường dẫn file tài liệu bài giảng đã tải lên (/public/files/...)',
    }),
    IsOptional(),
    IsString(),
    MaxLength(500),
    ValidateIf((object) => typeof object.fileUrl === 'string' && object.fileUrl.trim().length > 0),
    Matches(LOCAL_LESSON_FILE_PATTERN, {
        message: 'Tài liệu bài giảng phải là đường dẫn file đã tải lên (/public/files/... định dạng PDF, DOCX, TXT hoặc MD)',
    }),
    __metadata("design:type", Object)
], CreateLessonDto.prototype, "fileUrl", void 0);
__decorate([
    ApiPropertyOptional({
        example: 'tai-lieu-bai-1.pdf',
        nullable: true,
        maxLength: 255,
    }),
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", Object)
], CreateLessonDto.prototype, "fileName", void 0);
__decorate([
    ApiPropertyOptional({ example: 'Ghi chú bài học', nullable: true, maxLength: 10000 }),
    IsOptional(),
    IsString(),
    MaxLength(10000),
    __metadata("design:type", Object)
], CreateLessonDto.prototype, "note", void 0);
__decorate([
    ApiPropertyOptional({ example: 'Tóm tắt nội dung bài học', nullable: true, maxLength: 3000 }),
    IsOptional(),
    IsString(),
    MaxLength(3000),
    __metadata("design:type", Object)
], CreateLessonDto.prototype, "summary", void 0);
export class UpdateLessonDto extends PartialType(CreateLessonDto, {
    skipNullProperties: false,
}) {
}
export class ReorderLessonsDto {
    lessonIds;
}
__decorate([
    ApiProperty({
        type: [String],
        example: ['6650c1f6f2f4f6e4c8bfe133', '6650c1f6f2f4f6e4c8bfe134'],
        description: 'Phải chứa đúng và đủ ID bài giảng hiện có, không trùng lặp.',
    }),
    IsArray(),
    IsMongoId({ each: true }),
    __metadata("design:type", Array)
], ReorderLessonsDto.prototype, "lessonIds", void 0);
export class CreateQuizQuestionDto {
    content;
    options;
    correctOption;
    explanation;
}
__decorate([
    ApiProperty({ example: 'NestJS module dùng để làm gì?', minLength: 5, maxLength: 500 }),
    IsString(),
    Length(5, 500),
    __metadata("design:type", String)
], CreateQuizQuestionDto.prototype, "content", void 0);
__decorate([
    ApiProperty({ type: [String], example: ['Đóng gói chức năng', 'Hiển thị giao diện'], minItems: 2, maxItems: 6 }),
    IsArray(),
    ArrayMinSize(2),
    ArrayMaxSize(6),
    ArrayUnique(),
    IsString({ each: true }),
    Length(1, 200, { each: true }),
    __metadata("design:type", Array)
], CreateQuizQuestionDto.prototype, "options", void 0);
__decorate([
    ApiProperty({
        example: 0,
        minimum: 0,
        maximum: 5,
        description: 'Chỉ số đáp án đúng bắt đầu từ 0 (0-based), phải nhỏ hơn số options.',
    }),
    Type(() => Number),
    IsInt(),
    Min(0),
    Max(5),
    __metadata("design:type", Number)
], CreateQuizQuestionDto.prototype, "correctOption", void 0);
__decorate([
    ApiProperty({ example: 'Module gom controller, provider và dependency.', minLength: 5, maxLength: 1000 }),
    IsString(),
    Length(5, 1000),
    __metadata("design:type", String)
], CreateQuizQuestionDto.prototype, "explanation", void 0);
export class UpdateQuizQuestionDto extends PartialType(CreateQuizQuestionDto, { skipNullProperties: false }) {
}
export class ManageCourseIdParamsDto {
    id;
}
__decorate([
    IsMongoId(),
    __metadata("design:type", String)
], ManageCourseIdParamsDto.prototype, "id", void 0);
export class CourseParamsDto {
    courseId;
}
__decorate([
    IsMongoId(),
    __metadata("design:type", String)
], CourseParamsDto.prototype, "courseId", void 0);
export class ChapterParamsDto extends CourseParamsDto {
    chapterId;
}
__decorate([
    IsMongoId(),
    __metadata("design:type", String)
], ChapterParamsDto.prototype, "chapterId", void 0);
export class LessonParamsDto extends ChapterParamsDto {
    lessonId;
}
__decorate([
    IsMongoId(),
    __metadata("design:type", String)
], LessonParamsDto.prototype, "lessonId", void 0);
export class QuizQuestionParamsDto extends LessonParamsDto {
    questionId;
}
__decorate([
    IsMongoId(),
    __metadata("design:type", String)
], QuizQuestionParamsDto.prototype, "questionId", void 0);
//# sourceMappingURL=manage-course.dto.js.map