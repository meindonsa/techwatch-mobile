import type { PersistedClient, Persister } from '@tanstack/react-query-persist-client';
import { File, Paths } from 'expo-file-system';

/** Délai minimal entre deux écritures sur le disque (les requêtes arrivent souvent par rafales). */
const THROTTLE_MS = 1_000;

/**
 * Sauvegarde le cache des requêtes dans un fichier du dossier de cache de l'app : la dernière
 * liste d'articles reste lisible sans réseau. Le fichier est supprimé à la déconnexion
 * (`removeClient`, appelé par `session.clear`).
 */
function createFilePersister(fileName = 'techwatch-query-cache.json'): Persister {
  const file = new File(Paths.cache, fileName);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: PersistedClient | null = null;

  const flush = () => {
    timer = null;
    const client = pending;
    pending = null;
    if (!client) return;
    try {
      if (!file.exists) file.create();
      file.write(JSON.stringify(client));
    } catch (error) {
      console.warn('[cache] écriture impossible', error);
    }
  };

  return {
    persistClient: (client) => {
      pending = client;
      if (!timer) timer = setTimeout(flush, THROTTLE_MS);
    },
    restoreClient: async () => {
      try {
        if (!file.exists) return undefined;
        return JSON.parse(await file.text()) as PersistedClient;
      } catch {
        // Fichier tronqué ou illisible : on repart d'un cache vide.
        return undefined;
      }
    },
    removeClient: () => {
      pending = null;
      if (timer) clearTimeout(timer);
      timer = null;
      try {
        if (file.exists) file.delete();
      } catch (error) {
        console.warn('[cache] suppression impossible', error);
      }
    },
  };
}

export const queryPersister = createFilePersister();
