import { request } from '@/lib/api/client';
import type {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  OAuthAccounts,
  RegisterRequest,
  ResetPasswordRequest,
  UpdatePasswordRequest,
  UpdateProfileRequest,
  User,
} from '@/lib/api/types';

export const usersApi = {
  login: (data: LoginRequest) => request<AuthResponse>('/auth/login', { method: 'POST', body: data }),

  register: (data: RegisterRequest) => request<User>('/auth/register', { method: 'POST', body: data }),

  logout: (refreshToken: string) => request('/auth/logout', { method: 'POST', body: { refreshToken } }),

  forgotPassword: (data: ForgotPasswordRequest) =>
    request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: data }),

  resetPassword: (data: ResetPasswordRequest) =>
    request<{ message: string }>('/auth/reset-password', { method: 'POST', body: data }),

  getProfile: () => request<User>('/users/me'),

  updateProfile: (data: UpdateProfileRequest) => request<User>('/users/me', { method: 'PATCH', body: data }),

  updatePassword: (data: UpdatePasswordRequest) =>
    request('/users/me/password', { method: 'PATCH', body: data }),

  getOAuthAccounts: (signal?: AbortSignal) => request<OAuthAccounts>('/users/me/oauth', { signal }),

  deleteAccount: () => request('/users/me', { method: 'DELETE' }),
};
