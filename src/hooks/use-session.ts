import { useSyncExternalStore } from 'react';

import { session, type SessionState } from '@/lib/session';

/** État de la session, mis à jour automatiquement (connexion, déconnexion, refresh). */
export function useSession(): SessionState & { isAuthenticated: boolean } {
  const state = useSyncExternalStore(session.subscribe, session.getSnapshot, session.getSnapshot);
  return { ...state, isAuthenticated: Boolean(state.accessToken) };
}
