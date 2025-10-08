/**
 * File upload utilities for handling image uploads
 */

export interface FileUploadResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

/**
 * Validates and processes an uploaded image file
 * @param file - The file to upload
 * @returns FileUploadResult with success status and imageUrl or error
 */
export function handleImageUpload(file: File): FileUploadResult {
  // Validate file type
  if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
    return {
      success: false,
      error: 'Invalid file type. Please upload a PNG or JPG image.',
    };
  }

  // Validate file size (5MB max)
  const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSizeInBytes) {
    return {
      success: false,
      error: 'File too large. Please upload an image smaller than 5MB.',
    };
  }

  // Create object URL for preview
  const imageUrl = URL.createObjectURL(file);

  return {
    success: true,
    imageUrl,
  };
}

/**
 * Formats file size in a human-readable format
 * @param bytes - File size in bytes
 * @returns Formatted file size string (e.g., "2.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Validates image file extension
 * @param filename - Name of the file
 * @returns true if valid image extension
 */
export function isValidImageFile(filename: string): boolean {
  const validExtensions = ['.png', '.jpg', '.jpeg'];
  const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  return validExtensions.includes(extension);
}

/**
 * Maximum file size constant (5MB)
 */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Accepted image MIME types
 */
export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];
