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

const SOURCE_URL = /^https?:\/\/(([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z0-9]{2,}|localhost)(:\d+)?(\/.*)?$/;

/** Ajoute `https://` quand l'adresse saisie n'a pas de protocole (« blog.exemple.com »). */
export function normalizeSourceUrl(value: string): string {
  const text = value.trim();
  return /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(text) ? text : `https://${text}`;
}

/** Même règle que `isUrl` de la webapp : http(s), nom de domaine (ou localhost), port et chemin optionnels. */
export function isSourceUrl(value: string): boolean {
  if (!value.trim()) return false;
  const url = normalizeSourceUrl(value);
  try {
    new URL(url);
  } catch {
    return false;
  }
  return SOURCE_URL.test(url);
}
