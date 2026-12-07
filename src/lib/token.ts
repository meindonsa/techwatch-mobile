/** Vrai si le JWT est expiré (ou le sera dans `skewSeconds`) ou illisible. Aucune vérification de signature : c'est l'API qui décide. */
export function isTokenExpired(token: string, skewSeconds = 10, nowMs: number = Date.now()): boolean {
  try {
    const payload = token.split('.')[1];
    if (!payload) return true;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const { exp } = JSON.parse(atob(base64)) as { exp?: unknown };
    return typeof exp !== 'number' || exp * 1000 <= nowMs + skewSeconds * 1000;
  } catch {
    return true;
  }
}
