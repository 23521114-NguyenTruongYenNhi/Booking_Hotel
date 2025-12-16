import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, User } from '../types';

interface AuthStore extends AuthState {
    login: (token: string, user: User) => void;
    logout: () => void;
    updateUser: (user: User) => void;
}

export const useAuthStore = create<AuthStore>()(
    persist(
        (set) => ({
            isAuthenticated: false,
            user: null,
            token: null,
            login: (token, user) => {
                localStorage.setItem('token', token);
                set({ isAuthenticated: true, token, user });
            },
            logout: () => {
                localStorage.removeItem('token');
                set({ isAuthenticated: false, token: null, user: null });
            },
            updateUser: (user) => set({ user }),
        }),
        {
            name: 'auth-storage',
        }
    )
);
