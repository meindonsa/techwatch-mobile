import { usersApi } from '@/lib/api/users';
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

  forgotPassword: (email: string) => usersApi.forgotPassword({ email }),

  resetPassword: (token: string, password: string) => usersApi.resetPassword({ token, password }),
};
