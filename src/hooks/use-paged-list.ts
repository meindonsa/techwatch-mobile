import { useCallback, useEffect, useReducer, useRef, type Reducer } from 'react';

import type { Page } from '@/lib/api/types';
import { getErrorMessage } from '@/lib/errors';
import { listCache } from '@/lib/list-cache';
import { initialListState, listReducer, type ListAction, type ListState, type LoadKind } from '@/lib/paged-list';

type Options<T> = {
  /** Identifie la liste (utilisateur + écran + recherche) : changer de clé recharge la liste. */
  cacheKey: string;
  size: number;
  fetchPage: (params: { index: number; size: number }, signal: AbortSignal) => Promise<Page<T>>;
  errorFallback?: string;
};

/**
 * Liste paginée avec cache en mémoire, sans bibliothèque :
 *  - au montage ou quand `cacheKey` change, la liste en cache s'affiche tout de suite et la
 *    première page est rechargée en arrière-plan ;
 *  - `loadMore` (fin de liste) ajoute la page suivante, `refresh` recharge la première ;
 *  - une requête plus récente annule la précédente ; après un échec de `loadMore`, il faut
 *    appeler `retry` (pas de boucle de requêtes quand le réseau est coupé).
 */
export function usePagedList<T extends { id: number }>({
  cacheKey,
  size,
  fetchPage,
  errorFallback = 'Impossible de charger les articles pour le moment.',
}: Options<T>) {
  const [state, dispatch] = useReducer(listReducer as Reducer<ListState<T>, ListAction<T>>, undefined, () =>
    initialListState<T>(cacheKey, listCache.peek<T>(cacheKey)),
  );

  const fetchRef = useRef(fetchPage);
  const stateRef = useRef(state);
  const controllerRef = useRef<AbortController | null>(null);

  // Doit rester avant l'effet de chargement : il lit la dernière `fetchPage`.
  useEffect(() => {
    fetchRef.current = fetchPage;
    stateRef.current = state;
  });

  const run = useCallback(
    async (kind: LoadKind) => {
      if (kind === 'more' && controllerRef.current) return;
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      const index = kind === 'more' ? stateRef.current.pages : 0;
      dispatch({ type: 'start', kind });
      try {
        const page = await fetchRef.current({ index, size }, controller.signal);
        if (controller.signal.aborted) return;
        dispatch({ type: 'loaded', kind, page });
      } catch (error) {
        if (controller.signal.aborted) return;
        dispatch({ type: 'failed', kind, message: getErrorMessage(error, errorFallback) });
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null;
      }
    },
    [size, errorFallback],
  );

  useEffect(() => {
    dispatch({ type: 'init', key: cacheKey, snapshot: listCache.peek<T>(cacheKey) });
    run('first');
    return () => controllerRef.current?.abort();
  }, [cacheKey, run]);

  useEffect(() => {
    if (state.key === cacheKey && !state.loading && state.pages > 0 && state.items.length > 0) {
      listCache.set(cacheKey, { items: state.items, total: state.total, pages: state.pages });
    }
  }, [state, cacheKey]);

  // Pendant le changement de clé (recherche), on n'affiche jamais les résultats de l'ancienne.
  const view = state.key === cacheKey ? state : initialListState<T>(cacheKey, listCache.peek<T>(cacheKey));
  const hasMore = view.items.length < view.total;

  const loadMore = useCallback(() => {
    if (!hasMore || view.loading || view.refreshing || view.loadingMore || view.errorKind === 'more') return;
    run('more');
  }, [hasMore, view.loading, view.refreshing, view.loadingMore, view.errorKind, run]);

  const refresh = useCallback(() => run('refresh'), [run]);
  const retry = useCallback(() => run(view.errorKind === 'more' ? 'more' : 'first'), [run, view.errorKind]);

  return {
    items: view.items,
    total: view.total,
    loading: view.loading,
    refreshing: view.refreshing,
    loadingMore: view.loadingMore,
    error: view.error,
    errorKind: view.errorKind,
    hasMore,
    loadMore,
    refresh,
    retry,
  };
}

export type PagedList<T extends { id: number }> = ReturnType<typeof usePagedList<T>>;
