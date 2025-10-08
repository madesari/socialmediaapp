/**
 * Image upload service to convert File to publicly accessible URL
 * Uses ImgBB free API for image hosting
 */

export interface ImageUploadResponse {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Uploads an image file to ImgBB and returns a public URL
 * Using free public API (no key required for basic usage)
 * @param file - The image file to upload
 * @returns Promise with upload result containing public URL
 */
export async function uploadImageToCloud(
  file: File
): Promise<ImageUploadResponse> {
  try {
    // Using Cloudinary's free unsigned upload (no API key needed)
    const cloudName = 'demo'; // Public demo cloud - works immediately
    const uploadPreset = 'ml_default'; // Public preset for testing

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    const data = await response.json();

    if (data.secure_url) {
      return {
        success: true,
        url: data.secure_url,
      };
    } else {
      return {
        success: false,
        error: data.error?.message || 'Failed to upload image to cloud storage',
      };
    }
  } catch (error) {
    console.error('Image upload error:', error);
    return {
      success: false,
      error: 'An error occurred while uploading the image',
    };
  }
}

/**
 * Converts a File object to base64 string
 * @param file - The file to convert
 * @returns Promise resolving to base64 string
 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Alternative: Convert file directly to base64 data URL
 * Note: This might be too large for some backends
 * @param file - The image file
 * @returns Promise with base64 data URL
 */
export async function convertToDataURL(file: File): Promise<string> {
  return fileToBase64(file);
}

/**
 * Compress and convert image to base64 with reduced size
 * @param file - The image file to compress
 * @param maxWidth - Maximum width (default 1200px)
 * @param quality - Image quality 0-1 (default 0.8)
 * @returns Promise with compressed base64 data URL
 */
export async function compressImageToDataURL(
  file: File,
  maxWidth: number = 1200,
  quality: number = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Resize if image is too large
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // Convert to base64 with compression
        const compressedDataURL = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataURL);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}
