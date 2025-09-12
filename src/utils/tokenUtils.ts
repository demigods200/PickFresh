// tokenUtils.ts - Simplified to use MMKV directly
import { storage } from '../storage';

export const getUserId = () => {
  return storage.getString('userId') || null
}

export const getCurrentUserId = (): string | null => {
  // Simple: just get from MMKV
  return getUserId() || null
};

export const getCurrentSellerName = (): string | null => {
  // Return user ID from MMKV (used as seller ID)
  return getUserId() || null
};

export const getCurrentUserEmail = (): string | null => {
  // This function is kept for compatibility but should be updated to use user store
  // For now, return null since we don't store email in MMKV
  return null
};
