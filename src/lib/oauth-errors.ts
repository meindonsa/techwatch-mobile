/**
 * Messages des codes d'erreur renvoyés par l'API à la fin d'un flux Google / GitHub
 * (`?error=<code>` à la connexion, `?link_error=<code>` à la liaison). Repris de la webapp.
 */
const LOGIN_ERRORS: Record<string, string> = {
  email_exists: 'Un compte existe déjà avec cet email. Réessaie, ou connecte-toi avec ton mot de passe.',
  email_not_verified: "Ton email n'est pas vérifié chez ce fournisseur. Vérifie-le puis réessaie.",
  access_denied: 'Connexion annulée.',
  invalid_state: 'La session de connexion a expiré. Réessaie.',
  invalid_code: 'Le lien de connexion a expiré. Réessaie.',
  not_configured: "Ce mode de connexion n'est pas disponible pour le moment.",
  provider_error: 'Le service de connexion ne répond pas. Réessaie dans un instant.',
  too_many_requests: 'Trop de tentatives. Patiente une minute puis réessaie.',
};

const LINK_ERRORS: Record<string, string> = {
  already_linked: 'Ce compte est déjà lié à un autre utilisateur de Tech-watch.',
  provider_already_linked: 'Un compte de ce type est déjà lié au tien.',
  access_denied: 'Liaison annulée.',
  invalid_state: 'Le lien a expiré. Réessaie.',
  not_configured: "Ce mode de connexion n'est pas disponible pour le moment.",
  provider_error: 'Le service ne répond pas. Réessaie dans un instant.',
};

export function getOAuthErrorMessage(code: string | null | undefined): string {
  return (code && LOGIN_ERRORS[code]) || 'Une erreur est survenue lors de la connexion';
}

export function getOAuthLinkErrorMessage(code: string | null | undefined): string {
  return (code && LINK_ERRORS[code]) || 'Une erreur est survenue lors de la liaison du compte';
}
