import { create } from 'zustand';
import { clearUserId, saveUserId } from '../utils/userStorage';

interface User {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    address?: unknown;
    userType?: 'buyer' | 'seller' | 'admin';
}

interface UserStore {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setUser: (user: User) => void;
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
    
    clearUser: () => set({ user: null, isAuthenticated: false }),
    setAuthenticated: (authenticated: boolean) => set({ isAuthenticated: authenticated }),
    setLoading: (loading: boolean) => set({ isLoading: loading }),

    logout: async () => {
        try {
            // Clear user ID using the simple utility
            clearUserId();
            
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