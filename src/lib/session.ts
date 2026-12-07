import { queryPersister } from '@/lib/query-persister';
import { queryClient } from '@/lib/query-client';
import * as storage from '@/lib/storage';
import type { User } from '@/lib/api/types';

/**
 * Session de l'utilisateur : tokens + profil, gardés en mémoire et persistés dans le
 * stockage sécurisé. C'est un store externe (lu dans les composants avec `useSession`),
 * ce qui permet au client API de la vider sans dépendre de React ni du routeur :
 * les écrans protégés se ferment d'eux-mêmes quand `isAuthenticated` passe à false.
 */

const KEYS = {
  user: 'techwatch.user',
  accessToken: 'techwatch.access_token',
  refreshToken: 'techwatch.refresh_token',
} as const;

export interface SessionState {
  /** false tant que la session n'a pas été relue depuis le stockage au démarrage. */
  ready: boolean;
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
}

export interface SessionData {
  user: User;
  accessToken: string;
  refreshToken: string;
}

let state: SessionState = { ready: false, user: null, accessToken: null, refreshToken: null };
const listeners = new Set<() => void>();

function setState(next: Partial<SessionState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function parseUser(raw: string | null): User | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export const session = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): SessionState {
    return state;
  },

  getUser: () => state.user,
  getAccessToken: () => state.accessToken,
  getRefreshToken: () => state.refreshToken,

  /** À appeler une fois au démarrage : relit la session persistée. */
  async load() {
    const [rawUser, accessToken, refreshToken] = await Promise.all([
      storage.getItem(KEYS.user),
      storage.getItem(KEYS.accessToken),
      storage.getItem(KEYS.refreshToken),
    ]);
    const user = parseUser(rawUser);
    // Une session sans refresh token ou sans profil est inutilisable : on repart d'une session vide.
    const valid = Boolean(user && accessToken && refreshToken);
    setState({
      ready: true,
      user: valid ? user : null,
      accessToken: valid ? accessToken : null,
      refreshToken: valid ? refreshToken : null,
    });
  },

  async save(data: SessionData) {
    setState({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken });
    await Promise.all([
      storage.setItem(KEYS.user, JSON.stringify(data.user)),
      storage.setItem(KEYS.accessToken, data.accessToken),
      storage.setItem(KEYS.refreshToken, data.refreshToken),
    ]);
  },

  async setAccessToken(accessToken: string) {
    setState({ accessToken });
    await storage.setItem(KEYS.accessToken, accessToken);
  },

  async setUser(user: User) {
    setState({ user });
    await storage.setItem(KEYS.user, JSON.stringify(user));
  },

  async clear() {
    setState({ user: null, accessToken: null, refreshToken: null });
    // Les articles en cache appartiennent à l'utilisateur qui se déconnecte.
    queryClient.clear();
    queryPersister.removeClient();
    await Promise.all([
      storage.removeItem(KEYS.user),
      storage.removeItem(KEYS.accessToken),
      storage.removeItem(KEYS.refreshToken),
    ]);
  },
};
