import { useIsRestoring, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { ApiError } from '@/lib/api/client';
import { articlesApi } from '@/lib/api/articles';
import type { Article, Page } from '@/lib/api/types';
import { getErrorMessage } from '@/lib/errors';

/**
 * Un article par son id. S'il vient d'être vu dans une liste du cache, il s'affiche
 * immédiatement (comme la webapp, qui réutilise l'article du store) ; la version complète
 * est chargée ensuite.
 */
export function useArticle(id: string | undefined) {
  const queryClient = useQueryClient();
  const isRestoring = useIsRestoring();
  const numericId = Number(id);
  const validId = Number.isInteger(numericId) && numericId > 0;

  const query = useQuery<Article>({
    queryKey: ['article', numericId],
    queryFn: ({ signal }) => articlesApi.get(numericId, signal),
    enabled: validId,
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 1,
    placeholderData: () => {
      const lists = queryClient.getQueriesData<InfiniteData<Page<Article>>>({ queryKey: ['articles'] });
      for (const [, data] of lists) {
        for (const page of data?.pages ?? []) {
          const found = page.objects.find((article) => article.id === numericId);
          if (found) return found;
        }
      }
      return undefined;
    },
  });

  const notFound = !validId || (query.error instanceof ApiError && query.error.status === 404);
  const article = notFound ? null : (query.data ?? null);

  return {
    article,
    loading: validId && query.isPending && (query.fetchStatus !== 'idle' || isRestoring),
    error: notFound || !query.error ? null : getErrorMessage(query.error, "Impossible de charger l'article pour le moment."),
    notFound,
    retry: () => {
      query.refetch();
    },
  };
}
