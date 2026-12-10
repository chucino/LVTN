import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { type ImageUploadFolder, UploadDocumentResponseDto, UploadResponseDto } from './dto/upload-response.dto.js';
export declare const MAX_IMAGE_SIZE_BYTES: number;
export declare const MAX_VIDEO_SIZE_BYTES: number;
export declare const MAX_DOCUMENT_SIZE_BYTES: number;
export declare function detectImageMimeFromBytes(buffer: Uint8Array): 'image/jpeg' | 'image/png' | 'image/webp' | null;
export declare function detectVideoMimeFromBytes(buffer: Uint8Array): 'video/mp4' | 'video/webm' | null;
export declare function extractTextFromDocxBuffer(buffer: Buffer): string | null;
export declare function resolveImageFolder(rawFolder: unknown): ImageUploadFolder;
export declare function createImageMulterOptions(): MulterOptions;
export declare function createVideoMulterOptions(): MulterOptions;
export declare function createDocumentMulterOptions(): MulterOptions;
export declare class UploadsService {
    private readonly logger;
    private readonly publicRoot;
    constructor();
    finalizeUploadedImage(file: Express.Multer.File | undefined, folder?: ImageUploadFolder): Promise<UploadResponseDto>;
    finalizeUploadedVideo(file: Express.Multer.File | undefined): Promise<UploadResponseDto>;
    finalizeUploadedDocument(file: Express.Multer.File | undefined): Promise<UploadDocumentResponseDto>;
    deleteLocalFile(publicUrl: string | null | undefined): Promise<void>;
    discardTempFile(filePath: string): Promise<void>;
    private readAndDetectImageMime;
    private readAndDetectVideoMime;
    private readHeaderBytes;
    private safeUnlink;
}
