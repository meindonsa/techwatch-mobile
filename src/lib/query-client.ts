import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

/** Une erreur 4xx (hors 429) ne se règle pas en réessayant : on l'affiche tout de suite. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  const status = (error as { status?: unknown } | null)?.status;
  if (typeof status === 'number' && status >= 400 && status < 500 && status !== 429) return false;
  return failureCount < 1;
}

/**
 * Cache des requêtes de l'app. Une liste déjà vue s'affiche tout de suite, puis elle est
 * rechargée en arrière-plan si elle date de plus de `staleTime`.
 * Il est vidé à la déconnexion (`session.clear`) : les articles appartiennent à l'utilisateur.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 10 * 60_000,
      retry: shouldRetry,
      refetchOnReconnect: true,
    },
  },
});

// Sur mobile, « la fenêtre reprend le focus » = l'app repasse au premier plan.
if (Platform.OS !== 'web') {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener('change', (state) => handleFocus(state === 'active'));
    return () => subscription.remove();
  });
}
