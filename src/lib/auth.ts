import type { OAuthProvider } from '@/lib/api/types';
import { ApiError } from '@/lib/api/client';
import { usersApi } from '@/lib/api/users';
import { getOAuthErrorMessage } from '@/lib/oauth-errors';
import { openOAuthLogin } from '@/lib/oauth';
import { session } from '@/lib/session';

/**
 * Actions d'authentification (équivalent des actions du store Pinia `user` de la webapp).
 * Elles ne naviguent pas : quand la session change, le layout racine ouvre ou ferme tout seul
 * les groupes d'écrans protégés (`Stack.Protected`).
 */
export const auth = {
  async login(email: string, password: string) {
    const data = await usersApi.login({ email, password });
    await session.save(data);
  },

  /**
   * Connexion avec Google ou GitHub : navigateur système, puis échange du code contre la session.
   * Retourne un message à afficher quand la connexion échoue, `null` si elle réussit ou est annulée
   * (la session change alors et `Stack.Protected` ouvre l'app).
   */
  async loginWithOAuth(provider: OAuthProvider): Promise<string | null> {
    const result = await openOAuthLogin(provider);
    if (result.status === 'cancelled') return null;
    if (result.status === 'error') return getOAuthErrorMessage(result.code);
    try {
      await session.save(await usersApi.oauthExchange(result.code));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return getOAuthErrorMessage('invalid_code');
      throw error;
    }
    return null;
  },

  /** Crée le compte sans connecter l'utilisateur (comme la webapp : il passe ensuite par le login). */
  async register(email: string, fullName: string, password: string) {
    await usersApi.register({ email, full_name: fullName, password });
  },

  async logout() {
    const refreshToken = session.getRefreshToken();
    try {
      if (refreshToken) await usersApi.logout(refreshToken);
    } catch (error) {
      // Hors ligne ou token déjà invalide : on déconnecte quand même localement.
      console.warn('[auth] logout côté serveur impossible', error);
    } finally {
      await session.clear();
    }
  },

  /** Change le nom complet et met à jour l'utilisateur gardé en session. */
  async updateName(fullName: string) {
    const user = await usersApi.updateProfile({ full_name: fullName });
    await session.setUser(user);
  },

  /** Recharge le profil (le nom a pu changer depuis un autre appareil). */
  async refreshProfile() {
    await session.setUser(await usersApi.getProfile());
  },

  /** Supprime le compte côté API, puis vide la session (le refresh token n'existe plus : pas de logout serveur). */
  async deleteAccount() {
    await usersApi.deleteAccount();
    await session.clear();
  },

  forgotPassword: (email: string) => usersApi.forgotPassword({ email }),

  updatePassword: (currentPassword: string, newPassword: string) =>
    usersApi.updatePassword({ currentPassword, newPassword }),

  resetPassword: (token: string, password: string) => usersApi.resetPassword({ token, password }),
};
