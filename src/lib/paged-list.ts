import type { Page } from '@/lib/api/types';
import type { ListSnapshot } from '@/lib/list-cache';

/**
 * État et réducteur d'une liste paginée (logique pure, sans React ni réseau).
 *  - `first`   : première page, au montage ou quand la clé (recherche) change ;
 *  - `refresh` : pull-to-refresh ;
 *  - `more`    : page suivante, au scroll.
 */

export type LoadKind = 'first' | 'refresh' | 'more';

export interface ListState<T> {
  /** Clé de cache de la liste affichée (ex. `articles:boris:list:react`). */
  key: string;
  items: T[];
  total: number;
  pages: number;
  /** Premier chargement sans rien à afficher (affiche les squelettes). */
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string | null;
  /** Quelle opération a échoué : l'interface propose « Réessayer » selon le cas. */
  errorKind: LoadKind | null;
}

export type ListAction<T> =
  | { type: 'init'; key: string; snapshot?: ListSnapshot<T> }
  | { type: 'start'; kind: LoadKind }
  | { type: 'loaded'; kind: LoadKind; page: Page<T> }
  | { type: 'failed'; kind: LoadKind; message: string };

export function initialListState<T>(key: string, snapshot?: ListSnapshot<T>): ListState<T> {
  return {
    key,
    items: snapshot?.items ?? [],
    total: snapshot?.total ?? 0,
    pages: snapshot?.pages ?? 0,
    loading: !snapshot,
    refreshing: false,
    loadingMore: false,
    error: null,
    errorKind: null,
  };
}

/**
 * Ajoute les éléments reçus sans doublon, dans l'ordre. Un article déjà présent est remplacé par
 * sa version à jour : quand de nouveaux articles arrivent, les pages se décalent et le même
 * article peut revenir d'une page à l'autre.
 */
export function mergeById<T extends { id: number }>(current: T[], incoming: T[]): T[] {
  const result = [...current];
  const positions = new Map(result.map((item, index) => [item.id, index]));
  for (const item of incoming) {
    const position = positions.get(item.id);
    if (position === undefined) {
      positions.set(item.id, result.length);
      result.push(item);
    } else {
      result[position] = item;
    }
  }
  return result;
}

export function listReducer<T extends { id: number }>(state: ListState<T>, action: ListAction<T>): ListState<T> {
  switch (action.type) {
    case 'init':
      return initialListState<T>(action.key, action.snapshot);

    case 'start':
      return {
        ...state,
        error: null,
        errorKind: null,
        loading: action.kind === 'first' && state.items.length === 0,
        refreshing: action.kind === 'refresh',
        loadingMore: action.kind === 'more',
      };

    case 'loaded': {
      const objects = action.page.objects ?? [];
      const total = action.page.total ?? 0;
      const done = { loading: false, refreshing: false, loadingMore: false, error: null, errorKind: null };

      if (action.kind !== 'more') {
        return { ...state, ...done, items: mergeById<T>([], objects), total, pages: 1 };
      }
      // Une page vide alors que `total` annonce encore des articles (suppressions, décalage) :
      // on s'arrête, sinon le scroll redemanderait des pages vides à l'infini.
      if (objects.length === 0) {
        return { ...state, ...done, total: state.items.length };
      }
      return { ...state, ...done, items: mergeById(state.items, objects), total, pages: state.pages + 1 };
    }

    case 'failed':
      return {
        ...state,
        loading: false,
        refreshing: false,
        loadingMore: false,
        error: action.message,
        errorKind: action.kind,
      };
  }
}
