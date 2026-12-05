/** Contrôle de forme uniquement : c'est l'API qui décide si l'adresse est acceptée. */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/**
 * Extrait le token de réinitialisation d'un texte collé : soit le lien complet reçu par email
 * (`…/reset-password?token=abc`), soit le token seul.
 */
export function extractResetToken(input: string): string {
  const text = input.trim();
  const match = /[?&]token=([^&#\s]+)/.exec(text);
  if (!match) return text;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}
