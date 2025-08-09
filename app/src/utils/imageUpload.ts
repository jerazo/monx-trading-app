import { Alert } from 'react-native';

/**
 * Utility functions for handling image uploads
 */

export interface ImageUploadResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

/**
 * Convert local image URI to base64 for API upload
 * This is a simple implementation - in production you'd want to use
 * a proper image upload service like AWS S3, Cloudinary, etc.
 */
export const convertImageToBase64 = async (uri: string): Promise<string | null> => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting image to base64:', error);
    return null;
  }
};

/**
 * Validate image file
 */
export const validateImage = (uri: string): boolean => {
  // Basic validation - you can expand this
  if (!uri || !uri.startsWith('file://') && !uri.startsWith('content://')) {
    return false;
  }
  return true;
};

/**
 * Get optimized image dimensions for upload
 */
export const getOptimizedDimensions = (width: number, height: number, maxSize: number = 1024) => {
  if (width <= maxSize && height <= maxSize) {
    return { width, height };
  }
  
  const ratio = Math.min(maxSize / width, maxSize / height);
  return {
    width: Math.round(width * ratio),
    height: Math.round(height * ratio),
  };
};

/**
 * Show image upload error alert
 */
export const showImageUploadError = (error: string) => {
  Alert.alert(
    'Image Upload Failed',
    error || 'Failed to upload image. Please try again.',
    [{ text: 'OK' }]
  );
};
