import { create } from 'zustand';
import userService from '../services/userService';
import { clearUserId, saveUserId } from '../utils/userStorage';

interface BankInformation {
    accountNumber?: string;
    routingNumber?: string;
    bankName?: string;
    accountHolderName?: string;
}

interface StoreInformation {
    storeName?: string;
    storeDescription?: string;
    storeAddress?: string;
    storePhone?: string;
    storeEmail?: string;
}

interface Address {
    street?: string;
    city?: string;
    state?: string;
    zipcode?: string;
    country?: string;
}

interface User {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    profileImage?: string;
    address?: Address;
    userType?: 'buyer' | 'seller' | undefined;
    bankInformation?: BankInformation;
    storeInformation?: StoreInformation;
}

interface UserStore {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setUser: (user: User) => void;
    updateUser: (updates: Partial<User>) => void;
    updateBankInformation: (bankInfo: BankInformation) => void;
    updateStoreInformation: (storeInfo: StoreInformation) => void;
    clearUser: () => void;
    setAuthenticated: (authenticated: boolean) => void;
    setLoading: (loading: boolean) => void;
    logout: () => Promise<void>;
}

const useUserStore = create<UserStore>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    
    setUser: (user: User) => {
        // Store user ID using the simple utility
        if (user?.id) {
            saveUserId(user.id);
        }
        
        // Update Zustand state
        set({ user });
    },

    updateUser: (updates: Partial<User>) => {
        set((state) => ({
            user: state.user ? { ...state.user, ...updates } : null
        }));
    },

    updateBankInformation: (bankInfo: BankInformation) => {
        set((state) => ({
            user: state.user ? { 
                ...state.user, 
                bankInformation: { ...state.user.bankInformation, ...bankInfo }
            } : null
        }));
    },

    updateStoreInformation: (storeInfo: StoreInformation) => {
        set((state) => ({
            user: state.user ? { 
                ...state.user, 
                storeInformation: { ...state.user.storeInformation, ...storeInfo }
            } : null
        }));
    },
    
    clearUser: () => set({ user: null, isAuthenticated: false }),
    setAuthenticated: (authenticated: boolean) => set({ isAuthenticated: authenticated }),
    setLoading: (loading: boolean) => set({ isLoading: loading }),

    // Fetch complete user data after login
    fetchAndStoreUserData: async (userId: string) => {
        try {
            console.log('🔄 UserStore: Fetching complete user data for ID:', userId);
            const userData = await userService.getUserById(userId);
            
            if (userData) {
                console.log('✅ UserStore: Complete user data received:', userData);
                set({
                    user: {
                        id: userId,
                        email: userData.email,
                        firstName: userData.firstName,
                        lastName: userData.lastName,
                        phoneNumber: userData.phoneNumber,
                        userType: userData.userType,
                        // profileImage: userData.profileImage, // Commented out as per user request
                        address: userData.address,
                        bankInformation: undefined, // Not available from userService
                        storeInformation: undefined // Not available from userService
                    },
                    isAuthenticated: true,
                    isLoading: false
                });
                console.log('✅ UserStore: User data stored successfully');
            } else {
                console.log('❌ UserStore: No user data found for ID:', userId);
                // Still set basic info if complete data not available
                set({
                    user: {
                        id: userId,
                        email: '', // Will be set from login response
                        firstName: '',
                        lastName: '',
                        phoneNumber: '',
                        userType: undefined
                    },
                    isAuthenticated: true,
                    isLoading: false
                });
            }
        } catch (error) {
            console.error('❌ UserStore: Error fetching user data:', error);
            // Set basic info even if fetch fails
            set({
                user: {
                    id: userId,
                    email: '', // Will be set from login response
                    firstName: '',
                    lastName: '',
                    phoneNumber: '',
                    userType: undefined
                },
                isAuthenticated: true,
                isLoading: false
            });
        }
    },

    logout: async () => {
        try {
            // Clear user ID using the simple utility
            clearUserId();
            
            // Clear auth token from storage
            const { storage } = await import('../storage');
            storage.delete('authToken');
            
            // Clear Zustand state
            set({ 
                user: null, 
                isAuthenticated: false,
                isLoading: false 
            });
        } catch (error) {
            console.error('Logout error:', error);
        }
    }
}));

export default useUserStore;    