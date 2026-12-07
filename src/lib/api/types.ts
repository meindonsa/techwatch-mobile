/** Types de l'API TechWatch (repris de la webapp : shared/api/*Service.ts). */

export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  full_name: string;
  password: string;
}

export interface UpdateProfileRequest {
  full_name: string;
}

export interface UpdatePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface Article {
  id: number;
  title: string;
  link: string;
  pub_date: string | null;
  summary: string | null;
  author: string | null;
  image: string | null;
  feed_id: number;
  fetched_at: string;
  source_name?: string;
}

export interface Feed {
  id: number;
  type: 'rss' | 'atom';
  feed_url: string;
  original_url: string;
  name: string;
  article_count: number;
  created_at: string;
}

export interface NewSource {
  name: string;
  url: string;
}

/** Réponse paginée des listes d'articles : `index` (page) et `size` en paramètres. */
export interface Page<T> {
  objects: T[];
  total: number;
}

export type PageParams = {
  index?: number;
  size?: number;
};

export type OAuthProvider = 'google' | 'github';

/** `GET /users/me/oauth` : `hasPassword` sert à savoir si l'on peut changer le mot de passe. */
export interface OAuthAccounts {
  hasPassword: boolean;
  providers: {
    provider: OAuthProvider;
    configured: boolean;
    linked: boolean;
    email: string | null;
    linkedAt: string | null;
  }[];
}
