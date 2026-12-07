import { useIsRestoring, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { sourcesApi } from '@/lib/api/sources';
import type { Feed, NewSource } from '@/lib/api/types';
import { getErrorMessage } from '@/lib/errors';

export const sourcesKey = (username: string) => ['sources', username] as const;

/** Sources auxquelles l'utilisateur est abonné. */
export function useSources(username: string) {
  // Le cache gardé sur le disque est relu au lancement : tant qu'il ne l'est pas, on est en chargement.
  const isRestoring = useIsRestoring();
  const query = useQuery({
    queryKey: sourcesKey(username),
    queryFn: ({ signal }) => sourcesApi.list(signal),
    enabled: username !== '',
  });

  return {
    sources: query.data ?? [],
    loading: query.isPending && (query.fetchStatus !== 'idle' || isRestoring),
    error: query.error ? getErrorMessage(query.error, 'Impossible de charger les sources pour le moment.') : null,
    refetch: query.refetch,
  };
}

/** Ajoute une source : l'API détecte le flux RSS/Atom et récupère les premiers articles. */
export function useAddSource(username: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (source: NewSource) => sourcesApi.create(source),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: sourcesKey(username) }),
        queryClient.invalidateQueries({ queryKey: ['articles', username] }),
      ]),
  });
}

/** Se désabonne d'une source : elle disparaît de la liste tout de suite, ses articles du fil ensuite. */
export function useUnsubscribe(username: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (feedId: number) => sourcesApi.unsubscribe(feedId),
    onSuccess: (_data, feedId) => {
      queryClient.setQueryData<Feed[]>(sourcesKey(username), (current) => current?.filter((feed) => feed.id !== feedId));
      queryClient.removeQueries({ queryKey: ['articles', username, { feedId }], exact: false });
      return queryClient.invalidateQueries({ queryKey: ['articles', username] });
    },
  });
}
