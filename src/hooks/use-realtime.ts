import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { usersApi } from '@/lib/api/users';
import { API_BASE_URL } from '@/lib/config';
import { RealtimeClient, toWebSocketUrl } from '@/lib/realtime';
import { session } from '@/lib/session';
import { isTokenExpired } from '@/lib/token';

import { sourcesKey } from '@/hooks/use-sources';

/** Quand plusieurs flux sont mis à jour d'un coup (un message par flux), on ne recharge qu'une fois. */
const REFETCH_DELAY_MS = 1000;

/**
 * Notifications en direct tant que l'app est au premier plan : un `new_articles` recharge les
 * listes d'articles affichées (et le nombre d'articles des sources). En arrière-plan la socket est
 * fermée (le système la couperait de toute façon), et rouverte au retour.
 */
export function useRealtime(username: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!username) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const refetch = () => {
      timer = null;
      queryClient.invalidateQueries({ queryKey: ['articles', username] });
      queryClient.invalidateQueries({ queryKey: sourcesKey(username) });
    };

    const client = new RealtimeClient({
      getUrl: async () => {
        let token = session.getAccessToken();
        if (!token || isTokenExpired(token)) {
          // Une requête authentifiée renouvelle le token sur 401 (voir le client API).
          await usersApi.getProfile();
          token = session.getAccessToken();
        }
        if (!token) throw new Error('Session expirée');
        return toWebSocketUrl(API_BASE_URL, username, token);
      },
      onNewArticles: () => {
        if (!timer) timer = setTimeout(refetch, REFETCH_DELAY_MS);
      },
    });

    const apply = (state: AppStateStatus) => (state === 'active' ? client.start() : client.stop());
    const initial: AppStateStatus = AppState.currentState === 'active' ? 'active' : 'background';
    apply(initial);
    const subscription = AppState.addEventListener('change', apply);

    return () => {
      subscription.remove();
      client.stop();
      if (timer) clearTimeout(timer);
    };
  }, [username, queryClient]);
}
