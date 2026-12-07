/**
 * Adresse web utilisable, ou `null` si elle ne l'est pas.
 * Liste blanche : http(s) et, si demandé, mailto. Tout le reste (javascript:, data:, intent:,
 * liens relatifs sans base…) est refusé, car les liens viennent du contenu des flux RSS.
 */
export function safeUrl(
  value: string | null | undefined,
  options: { allowMailto?: boolean; protocolRelative?: boolean } = {},
): string | null {
  const url = value?.trim();
  if (!url) return null;
  if (url.startsWith('//')) return options.protocolRelative ? `https:${url}` : null;
  if (/^https?:\/\/[^\s/]/i.test(url)) return url;
  if (options.allowMailto && /^mailto:[^\s]+$/i.test(url)) return url;
  return null;
}
