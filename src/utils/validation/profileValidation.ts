export interface UserData {
  id?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  profileImage?: string;
  userType?: 'buyer' | 'seller';
  bankInformation?: {
    accountNumber?: string;
    routingNumber?: string;
    bankName?: string;
    accountHolderName?: string;
  };
  storeInformation?: {
    storeName?: string;
    storeDescription?: string;
    storeAddress?: string;
    storePhone?: string;
    storeEmail?: string;
  };
}

export const checkProfileCompletion = (userData: UserData): boolean => {
  if (!userData) return false;
  
  const requiredFields = ['firstName', 'lastName', 'email', 'phoneNumber'];
  return requiredFields.every(field => userData[field as keyof UserData]);
};

// Essential validation for basic user actions
export const checkEssentialUserInfo = (userData: UserData): boolean => {
  if (!userData) {
    console.log('❌ Validation: userData is null/undefined');
    return false;
  }
  
  // Most important fields: firstName, lastName, userType
  const essentialFields = ['firstName', 'lastName', 'userType'];
  const result = essentialFields.every(field => {
    const value = userData[field as keyof UserData];
    console.log(`🔍 Validation: ${field} =`, value);
    return value;
  });
  
  console.log('✅ Validation result:', result);
  return result;
};

export const checkBankCompletion = (userData: UserData): boolean => {
  if (!userData?.bankInformation) return false;
  
  const requiredFields = ['accountNumber', 'routingNumber', 'bankName', 'accountHolderName'];
  return requiredFields.every(field => userData.bankInformation![field as keyof typeof userData.bankInformation]);
};

export const checkStoreCompletion = (userData: UserData): boolean => {
  if (!userData?.storeInformation) return false;
  
  const requiredFields = ['storeName', 'storeDescription', 'storeAddress', 'storePhone', 'storeEmail'];
  return requiredFields.every(field => userData.storeInformation![field as keyof typeof userData.storeInformation]);
};

export const checkUserCompletion = (userData: UserData): {
  profileComplete: boolean;
  bankComplete: boolean;
  storeComplete: boolean;
  canAddProducts: boolean;
  canMakePurchases: boolean;
  canWithdrawMoney: boolean;
} => {
  const profileComplete = checkProfileCompletion(userData);
  const bankComplete = checkBankCompletion(userData);
  const storeComplete = checkStoreCompletion(userData);
  
  // Role-based validation logic
  if (userData.userType === 'buyer') {
    // Buyers only need profile completion
    return {
      profileComplete,
      bankComplete: false, // Not applicable for buyers
      storeComplete: false, // Not applicable for buyers
      canAddProducts: false, // Buyers can't add products
      canMakePurchases: profileComplete, // Can make purchases if profile complete
      canWithdrawMoney: false // Buyers can't withdraw money
    };
  } else if (userData.userType === 'seller') {
    // Sellers need profile + store + bank completion
    return {
      profileComplete,
      bankComplete,
      storeComplete,
      canAddProducts: profileComplete && storeComplete, // Can add products if profile + store complete
      canMakePurchases: false, // Sellers don't make purchases
      canWithdrawMoney: profileComplete && storeComplete && bankComplete // Can withdraw if all complete
    };
  } else {
    // Default case (no userType or unknown type)
    return {
      profileComplete,
      bankComplete: false,
      storeComplete: false,
      canAddProducts: false,
      canMakePurchases: false,
      canWithdrawMoney: false
    };
  }
};

// Helper functions for specific validations
export const canUserMakePurchases = (userData: UserData): boolean => {
  return checkUserCompletion(userData).canMakePurchases;
};

export const canUserAddProducts = (userData: UserData): boolean => {
  return checkUserCompletion(userData).canAddProducts;
};

export const canUserWithdrawMoney = (userData: UserData): boolean => {
  return checkUserCompletion(userData).canWithdrawMoney;
};

export const getMissingFieldsForUser = (userData: UserData): string[] => {
  const completion = checkUserCompletion(userData);
  const missingFields: string[] = [];
  
  if (!completion.profileComplete) {
    missingFields.push('Profile Information');
  }
  
  if (userData.userType === 'seller') {
    if (!completion.storeComplete) {
      missingFields.push('Store Information');
    }
    if (!completion.bankComplete) {
      missingFields.push('Bank Information');
    }
  }
  
  return missingFields;
};

// Get missing essential fields for basic actions
export const getMissingEssentialFields = (userData: UserData): string[] => {
  const missingFields: string[] = [];
  
  if (!userData.firstName) {
    missingFields.push('First Name');
  }
  if (!userData.lastName) {
    missingFields.push('Last Name');
  }
  if (!userData.userType) {
    missingFields.push('User Type');
  }
  
  return missingFields;
};
