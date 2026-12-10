var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsMongoId, Min, ValidateNested, } from 'class-validator';
export class QuizAnswerItemDto {
    questionId;
    selectedOption;
}
__decorate([
    ApiProperty({
        example: '6650c1f6f2f4f6e4c8bfe130',
        description: 'Mongo ObjectId của câu hỏi trắc nghiệm',
    }),
    IsMongoId({ message: 'questionId phải là Mongo ObjectId hợp lệ' }),
    __metadata("design:type", String)
], QuizAnswerItemDto.prototype, "questionId", void 0);
__decorate([
    ApiProperty({
        example: 1,
        description: 'Chỉ số đáp án học viên lựa chọn (0-based)',
    }),
    Type(() => Number),
    IsInt({ message: 'selectedOption phải là số nguyên' }),
    Min(0, { message: 'selectedOption không được nhỏ hơn 0' }),
    __metadata("design:type", Number)
], QuizAnswerItemDto.prototype, "selectedOption", void 0);
export class SubmitQuizDto {
    answers;
}
__decorate([
    ApiProperty({
        type: [QuizAnswerItemDto],
        description: 'Danh sách câu trả lời cho các câu hỏi trắc nghiệm của bài giảng',
    }),
    IsArray({ message: 'answers phải là một mảng' }),
    ArrayMinSize(1, { message: 'Cần gửi ít nhất 1 câu trả lời' }),
    ValidateNested({ each: true }),
    Type(() => QuizAnswerItemDto),
    __metadata("design:type", Array)
], SubmitQuizDto.prototype, "answers", void 0);
//# sourceMappingURL=submit-quiz.dto.js.map