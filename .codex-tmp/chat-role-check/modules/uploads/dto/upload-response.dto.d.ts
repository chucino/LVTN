export declare const IMAGE_UPLOAD_FOLDERS: readonly ["courses", "avatars"];
export type ImageUploadFolder = (typeof IMAGE_UPLOAD_FOLDERS)[number];
export declare class UploadImageQueryDto {
    folder: ImageUploadFolder;
}
export declare class UploadResponseDto {
    url: string;
    filename: string;
    size: number;
    mimeType: string;
}
export declare class UploadDocumentResponseDto extends UploadResponseDto {
    originalName: string;
    extractedText: string | null;
}
