/** Lit les paramètres d'une adresse (`new URL().searchParams` n'est pas fiable sur React Native). */
export function readQuery(url: string): Record<string, string> {
  const query = url.split('#')[0].split('?')[1] ?? '';
  const params: Record<string, string> = {};
  for (const pair of query.split('&')) {
    if (!pair) continue;
    const [rawKey, rawValue = ''] = pair.split('=');
    try {
      params[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue.replace(/\+/g, ' '));
    } catch {
      // Paramètre mal encodé : ignoré.
    }
  }
  return params;
}
