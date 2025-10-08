/**
 * Image utility functions for handling image URLs and fallbacks
 */

// Default placeholder images
export const PLACEHOLDER_IMAGES = {
  AVATAR: '/images/placeholder-avatar.jpg',
  POST: '/images/placeholder-post.jpg',
  LOGO: '/logos/app-logo.svg',
} as const;

/**
 * Get image URL with fallback
 * @param url - The image URL
 * @param fallback - Fallback image path
 * @returns The image URL or fallback
 */
export function getImageUrl(
  url?: string | null,
  fallback: string = PLACEHOLDER_IMAGES.AVATAR
): string {
  if (!url || url === 'null' || url === 'undefined') {
    return fallback;
  }

  // If it's already a full URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // If it's a relative path, ensure it starts with /
  if (!url.startsWith('/')) {
    return `/${url}`;
  }

  return url;
}

/**
 * Get avatar URL with fallback
 * @param avatarUrl - The avatar URL
 * @returns The avatar URL or default avatar
 */
export function getAvatarUrl(avatarUrl?: string | null): string {
  return getImageUrl(avatarUrl, PLACEHOLDER_IMAGES.AVATAR);
}

/**
 * Get post image URL with fallback
 * @param imageUrl - The post image URL
 * @returns The image URL or default post image
 */
export function getPostImageUrl(imageUrl?: string | null): string {
  return getImageUrl(imageUrl, PLACEHOLDER_IMAGES.POST);
}

/**
 * Check if an image URL is valid
 * @param url - The image URL to validate
 * @returns True if the URL is valid
 */
export function isValidImageUrl(url?: string | null): boolean {
  if (!url || url === 'null' || url === 'undefined') {
    return false;
  }

  try {
    new URL(url);
    return true;
  } catch {
    // If it's a relative path, it's valid
    return url.startsWith('/') || !url.includes('://');
  }
}
