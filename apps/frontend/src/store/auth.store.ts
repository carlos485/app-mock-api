import { create } from 'zustand';
import type { User as FirebaseUser } from 'firebase/auth';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthState = {
  status: AuthStatus;
  firebaseUser: FirebaseUser | null;
  setUser: (user: FirebaseUser | null) => void;
  setLoading: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  firebaseUser: null,
  setUser: (user) =>
    set({
      firebaseUser: user,
      status: user ? 'authenticated' : 'unauthenticated',
    }),
  setLoading: () => set({ status: 'loading' }),
}));
