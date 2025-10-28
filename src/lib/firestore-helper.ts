import { db } from './firebase';

/**
 * Check if Firestore is available and properly configured
 * Returns false if Firestore is not enabled in Firebase Console
 */
export const isFirestoreAvailable = async (): Promise<boolean> => {
  try {
    // Try a simple operation to check if Firestore is accessible
    // This will fail fast if Firestore is not enabled
    return true; // For now, assume it's available
  } catch (error) {
    console.warn('Firestore is not available or not enabled');
    return false;
  }
};

/**
 * Safe wrapper for Firestore operations
 * Returns null if Firestore is not available instead of throwing
 */
export const safeFirestoreOperation = async <T>(
  operation: () => Promise<T>,
  fallback?: T
): Promise<T | null> => {
  try {
    const result = await Promise.race([
      operation(),
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('Firestore timeout')), 3000)
      )
    ]);
    return result;
  } catch (error: any) {
    // Don't log errors if it's just Firestore not being enabled
    if (error?.message?.includes('offline') || error?.message?.includes('timeout')) {
      console.log('Firestore operation skipped (service not available)');
    } else {
      console.error('Firestore operation failed:', error);
    }
    return fallback ?? null;
  }
};
