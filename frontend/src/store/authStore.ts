import { create } from 'zustand';
import { User, LoginInput, RegisterInput } from '../types';
import { authService } from '../services/auth';
import { storage } from '../utils/storage';
import { socketService } from '../services/socket';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<User, 'full_name' | 'bio' | 'phone' | 'avatar_url'>>) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (input: LoginInput) => {
    set({ isLoading: true, error: null });
    try {
      const tokens = await authService.login(input);
      await storage.setTokens(tokens.access_token, tokens.refresh_token);
      const user = await authService.getMe();
      await socketService.connect();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Login failed. Please try again.';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  register: async (input: RegisterInput) => {
    set({ isLoading: true, error: null });
    try {
      const tokens = await authService.register(input);
      await storage.setTokens(tokens.access_token, tokens.refresh_token);
      const user = await authService.getMe();
      await socketService.connect();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Registration failed. Please try again.';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore logout API errors
    } finally {
      socketService.disconnect();
      await storage.clearTokens();
      set({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
  },

  loadUser: async () => {
    set({ isLoading: true });
    try {
      const token = await storage.getAccessToken();
      if (!token) {
        set({ isLoading: false });
        return;
      }
      const user = await authService.getMe();
      await socketService.connect();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      await storage.clearTokens();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateProfile: async (updates) => {
    try {
      const user = await authService.updateProfile(updates);
      set({ user });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to update profile.';
      set({ error: message });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
