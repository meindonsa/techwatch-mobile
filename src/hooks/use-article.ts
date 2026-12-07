import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/lib/api/client';
import { articlesApi } from '@/lib/api/articles';
import type { Article } from '@/lib/api/types';
import { getErrorMessage } from '@/lib/errors';
import { listCache } from '@/lib/list-cache';

/**
 * Un article par son id. S'il vient d'être vu dans une liste, il s'affiche immédiatement
 * (comme la webapp, qui réutilise l'article du store) ; la version complète est chargée ensuite.
 */
export function useArticle(id: string | undefined) {
  const numericId = Number(id);
  const validId = Number.isInteger(numericId) && numericId > 0;

  const [article, setArticle] = useState<Article | null>(() =>
    validId ? (listCache.findItem<Article>(numericId) ?? null) : null,
  );
  const [loading, setLoading] = useState(validId && !article);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(!validId);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!validId) return;
    const controller = new AbortController();
    setError(null);

    articlesApi
      .get(numericId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setArticle(data);
        setNotFound(false);
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        if (e instanceof ApiError && e.status === 404) {
          setNotFound(true);
          setArticle(null);
        } else {
          setError(getErrorMessage(e, "Impossible de charger l'article pour le moment."));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [numericId, validId, attempt]);

  const retry = useCallback(() => {
    setLoading(true);
    setAttempt((value) => value + 1);
  }, []);

  return { article, loading, error, notFound, retry };
}
