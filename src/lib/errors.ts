import { ApiError } from '@/lib/api/client';

/**
 * Message à afficher pour une erreur d'appel API.
 * On garde le message de l'API quand il existe (« Identifiants invalides », 429, réseau…) ;
 * pour une erreur serveur sans message utile (« Erreur 500 »), on utilise le texte de repli.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (/^Erreur \d+$/.test(error.message)) return fallback;
    return error.message || fallback;
  }
  return fallback;
}
