import { MockUser } from '../api/mockData/users';

export interface AuthResponse {
  success: boolean;
  user?: MockUser;
  token?: string;
  error?: string;
}

export interface RegisterResponse {
  success: boolean;
  user?: MockUser;
  token?: string;
  error?: string;
}

export interface AuthService {
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    userType: 'buyer' | 'seller';
  }) => Promise<RegisterResponse>;
  validateToken: (token: string) => Promise<AuthResponse>;
  logout: () => Promise<{ success: boolean }>;
}

// TODO: Switch between mock and real auth service
// For now, using mock service
// In the future, import realAuthService instead
import { mockAuthService } from './mockAuthService';
export const authService: AuthService = mockAuthService;

// Future implementation:
// import { realAuthService } from './realAuthService';
// export const authService: AuthService = realAuthService;
