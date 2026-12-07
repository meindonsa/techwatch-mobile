/**
 * Cache en mémoire des listes déjà chargées : revenir sur un écran affiche tout de suite les
 * articles connus pendant que la première page est rechargée en arrière-plan.
 * Il est vidé à la déconnexion et ne dépasse pas MAX_ENTRIES listes (la plus ancienne saute).
 */

export interface ListSnapshot<T> {
  items: T[];
  total: number;
  /** Nombre de pages déjà chargées (la prochaine à demander a cet index). */
  pages: number;
}

const MAX_ENTRIES = 20;
const entries = new Map<string, ListSnapshot<unknown>>();

export const listCache = {
  /** Lit une liste sans changer son ancienneté. */
  peek<T>(key: string): ListSnapshot<T> | undefined {
    return entries.get(key) as ListSnapshot<T> | undefined;
  },

  set<T>(key: string, snapshot: ListSnapshot<T>) {
    entries.delete(key);
    entries.set(key, snapshot);
    while (entries.size > MAX_ENTRIES) {
      const oldest = entries.keys().next().value;
      if (oldest === undefined) break;
      entries.delete(oldest);
    }
  },

  /** Cherche un élément par id dans toutes les listes (ouverture instantanée d'un article). */
  findItem<T extends { id: number }>(id: number): T | undefined {
    for (const snapshot of [...entries.values()].reverse()) {
      const found = (snapshot.items as T[]).find((item) => item.id === id);
      if (found) return found;
    }
    return undefined;
  },

  clear() {
    entries.clear();
  },
};
