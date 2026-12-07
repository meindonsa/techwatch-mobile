import { request } from '@/lib/api/client';
import type {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  OAuthAccounts,
  OAuthProvider,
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

  /** Échange le code à usage unique reçu après Google/GitHub contre la session. */
  oauthExchange: (code: string) => request<AuthResponse>('/auth/oauth/exchange', { method: 'POST', body: { code } }),

  /** URL de consentement pour lier un provider ; `client: 'mobile'` fait revenir le flux sur l'app. */
  startOAuthLink: (provider: OAuthProvider) =>
    request<{ url: string }>(`/users/me/oauth/${provider}/start`, { method: 'POST', body: { client: 'mobile' } }),

  unlinkOAuth: (provider: OAuthProvider) => request(`/users/me/oauth/${provider}`, { method: 'DELETE' }),

  deleteAccount: () => request('/users/me', { method: 'DELETE' }),
};
