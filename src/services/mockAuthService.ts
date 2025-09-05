import { findUserByCredentials, findUserById, MockUser } from '../api/mockData/users';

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

// TODO: Replace with backend API
export const mockAuthService = {
  // Simulate API delay
  delay: (ms: number = 1000) => new Promise(resolve => setTimeout(resolve, ms)),

  // Mock login function
  login: async (email: string, password: string): Promise<AuthResponse> => {
    try {
      // Simulate API delay
      await mockAuthService.delay(1000);

      const user = findUserByCredentials(email, password);
      
      if (!user) {
        return {
          success: false,
          error: 'INVALID_LOGIN_CREDENTIALS'
        };
      }

      // Generate mock token
      const mockToken = `mock_token_${user.id}_${Date.now()}`;

      return {
        success: true,
        user,
        token: mockToken
      };
    } catch (error) {
      return {
        success: false,
        error: 'LOGIN_FAILED'
      };
    }
  },

  // Mock register function
  register: async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    userType: 'buyer' | 'seller';
  }): Promise<RegisterResponse> => {
    try {
      // Simulate API delay
      await mockAuthService.delay(1500);

      // Check if user already exists
      const existingUser = findUserByCredentials(userData.email, userData.password);
      if (existingUser) {
        return {
          success: false,
          error: 'USER_ALREADY_EXISTS'
        };
      }

      // Create new mock user
      const newUser: MockUser = {
        id: `user-${Date.now()}`,
        email: userData.email,
        password: userData.password,
        firstName: userData.firstName,
        lastName: userData.lastName,
        phoneNumber: userData.phoneNumber,
        userType: userData.userType,
        address: {
          street: '',
          city: '',
          state: '',
          country: '',
          zipCode: ''
        }
      };

      // Generate mock token
      const mockToken = `mock_token_${newUser.id}_${Date.now()}`;

      return {
        success: true,
        user: newUser,
        token: mockToken
      };
    } catch (error) {
      return {
        success: false,
        error: 'REGISTRATION_FAILED'
      };
    }
  },

  // Mock token validation
  validateToken: async (token: string): Promise<AuthResponse> => {
    try {
      // Simulate API delay
      await mockAuthService.delay(500);

      // Extract user ID from mock token
      const tokenParts = token.split('_');
      if (tokenParts.length < 3) {
        return {
          success: false,
          error: 'INVALID_TOKEN'
        };
      }

      const userId = tokenParts[2];
      const user = findUserById(userId);

      if (!user) {
        return {
          success: false,
          error: 'USER_NOT_FOUND'
        };
      }

      return {
        success: true,
        user,
        token
      };
    } catch (error) {
      return {
        success: false,
        error: 'TOKEN_VALIDATION_FAILED'
      };
    }
  },

  // Mock logout function
  logout: async (): Promise<{ success: boolean }> => {
    try {
      // Simulate API delay
      await mockAuthService.delay(300);
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  }
};
