import api from './api';
import { AuthTokens, LoginInput, RegisterInput, User } from '../types';

export const authService = {
  async register(input: RegisterInput): Promise<AuthTokens> {
    const { data } = await api.post<AuthTokens>('/auth/register', input);
    return data;
  },

  async login(input: LoginInput): Promise<AuthTokens> {
    const { data } = await api.post<AuthTokens>('/auth/login', input);
    return data;
  },

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    const { data } = await api.post<AuthTokens>('/auth/refresh', {
      refresh_token: refreshToken,
    });
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async getMe(): Promise<User> {
    const { data } = await api.get<User>('/users/me');
    return data;
  },

  async updateProfile(updates: Partial<Pick<User, 'full_name' | 'bio' | 'phone' | 'avatar_url'>>): Promise<User> {
    const { data } = await api.put<User>('/users/me', updates);
    return data;
  },
};
