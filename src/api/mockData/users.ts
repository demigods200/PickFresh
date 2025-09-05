export interface MockUser {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  userType: 'buyer' | 'seller' | 'admin';
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
}

export const mockUsers: MockUser[] = [
  {
    id: 'user-001',
    email: 'test@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User',
    phoneNumber: '+1234567890',
    userType: 'buyer',
    address: {
      street: '123 Test Street',
      city: 'Test City',
      state: 'TS',
      country: 'USA',
      zipCode: '12345'
    }
  }
];

export const findUserByCredentials = (email: string, password: string): MockUser | null => {
  return mockUsers.find(user => user.email === email && user.password === password) || null;
};

export const findUserById = (id: string): MockUser | null => {
  return mockUsers.find(user => user.id === id) || null;
};
