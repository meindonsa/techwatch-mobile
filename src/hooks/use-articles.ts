import { useInfiniteQuery, useIsRestoring } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import { articlesApi } from '@/lib/api/articles';
import type { Article } from '@/lib/api/types';
import { getErrorMessage } from '@/lib/errors';

type Options = {
  username: string;
  size: number;
  /** Mot recherché (`searchKey`) ; vide = tous les articles. */
  search?: string;
  /** Sert à l'écran « articles d'une source » (phase 4). */
  feedId?: number;
};

/**
 * Liste paginée d'articles (`useInfiniteQuery`). L'API pagine par numéro de page (`index`, 0 au
 * départ) et répond `{ objects, total }` : on s'arrête quand tout est chargé, ou quand une page
 * revient vide (protège d'un `total` incohérent).
 */
export function useArticles({ username, size, search = '', feedId }: Options) {
  const isRestoring = useIsRestoring();
  const query = useInfiniteQuery({
    queryKey: ['articles', username, { feedId: feedId ?? null, search, size }],
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => {
      const params = { index: pageParam, size };
      if (feedId !== undefined) return articlesApi.listByFeed(feedId, params, signal);
      return articlesApi.list(search ? { ...params, searchKey: search } : params, signal);
    },
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, page) => sum + page.objects.length, 0);
      return lastPage.objects.length > 0 && loaded < lastPage.total ? allPages.length : undefined;
    },
    enabled: username !== '',
  });

  // Le même article peut passer d'une page à l'autre si la liste bouge entre deux requêtes.
  const items = useMemo(() => {
    const byId = new Map<number, Article>();
    for (const page of query.data?.pages ?? []) {
      for (const article of page.objects) byId.set(article.id, article);
    }
    return [...byId.values()];
  }, [query.data]);

  const { fetchNextPage, refetch, hasNextPage, isFetching, isFetchNextPageError } = query;

  // `isRefetching` est aussi vrai pour un rechargement silencieux : seul le geste de
  // pull-to-refresh doit afficher le cercle de chargement.
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  // Pas de boucle de requêtes quand le réseau est coupé : après un échec, `retry` est explicite.
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetching && !isFetchNextPageError) fetchNextPage();
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  const retry = useCallback(() => {
    if (isFetchNextPageError) fetchNextPage();
    else refetch();
  }, [isFetchNextPageError, fetchNextPage, refetch]);

  return {
    items,
    loading: query.isPending && (query.fetchStatus !== 'idle' || isRestoring),
    refreshing,
    loadingMore: query.isFetchingNextPage,
    error: query.error ? getErrorMessage(query.error, 'Impossible de charger les articles pour le moment.') : null,
    errorKind: query.error ? (isFetchNextPageError ? ('more' as const) : ('first' as const)) : null,
    hasMore: Boolean(hasNextPage),
    loadMore,
    refresh,
    retry,
  };
}

export type ArticlesList = ReturnType<typeof useArticles>;
