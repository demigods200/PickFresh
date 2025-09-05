// userStorage.ts - Simple MMKV-based user ID management
import { storage } from '../storage';

export const saveUserId = (userId: string) => {
  storage.set('userId', userId);
};

export const getUserId = (): string | null => {
  const userId = storage.getString('userId');
  return userId || null;
};

export const clearUserId = () => {
  storage.delete('userId');
};

export const hasUserId = (): boolean => {
  const userId = storage.getString('userId');
  return !!userId;
};

// User profile info functions
export const saveUserInfo = (userInfo: {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}) => {
  storage.set('userFirstName', userInfo.firstName);
  storage.set('userLastName', userInfo.lastName);
  storage.set('userEmail', userInfo.email);
  storage.set('userPhoneNumber', userInfo.phoneNumber);
};

export const getUserInfo = () => {
  const userInfo = {
    firstName: storage.getString('userFirstName') || '',
    lastName: storage.getString('userLastName') || '',
    email: storage.getString('userEmail') || '',
    phoneNumber: storage.getString('userPhoneNumber') || '',
  };
  return userInfo;
};

export const clearUserInfo = () => {
  storage.delete('userFirstName');
  storage.delete('userLastName');
  storage.delete('userEmail');
  storage.delete('userPhoneNumber');
};
