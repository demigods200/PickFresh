// tokenUtils.ts - Simplified to use MMKV directly
import { getUserId } from './userStorage';

export const getCurrentUserId = (): string | null => {
  // Simple: just get from MMKV
  return getUserId();
};

export const getCurrentSellerName = (): string | undefined => {
  // Return user ID from MMKV (used as seller ID)
  return getUserId() || undefined;
};

export const getCurrentUserEmail = (): string | null => {
  // This function is kept for compatibility but should be updated to use user store
  // For now, return null since we don't store email in MMKV
  return null;
};
