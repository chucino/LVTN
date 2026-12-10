import { type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { UploadDocumentResponseDto, UploadImageQueryDto, UploadResponseDto } from './dto/upload-response.dto.js';
import { UploadsService } from './uploads.service.js';
export declare class UploadsController {
    private readonly uploadsService;
    constructor(uploadsService: UploadsService);
    uploadImage(file: Express.Multer.File | undefined, query: UploadImageQueryDto, actor: CurrentUserData): Promise<UploadResponseDto>;
    uploadVideo(file: Express.Multer.File | undefined): Promise<UploadResponseDto>;
    uploadDocument(file: Express.Multer.File | undefined): Promise<UploadDocumentResponseDto>;
}
