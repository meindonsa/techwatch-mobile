import * as WebBrowser from 'expo-web-browser';

import { API_BASE_URL } from '@/lib/config';
import type { OAuthProvider } from '@/lib/api/types';

/**
 * Adresse sur laquelle l'API ramène l'utilisateur à la fin du flux (`MOBILE_REDIRECT_URI` côté API,
 * `techwatchmobile://oauth` par défaut). Le scheme est celui de `app.json` : il n'existe que dans un
 * development build ou une app installée, pas dans Expo Go.
 */
export const OAUTH_REDIRECT_URI = 'techwatchmobile://oauth';

export const OAUTH_PROVIDERS: Record<OAuthProvider, { label: string }> = {
  google: { label: 'Google' },
  github: { label: 'GitHub' },
};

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

export type OAuthLoginResult =
  | { status: 'success'; code: string }
  | { status: 'error'; code: string }
  | { status: 'cancelled' };

/** Ouvre la connexion Google / GitHub dans la session d'authentification du système. */
export async function openOAuthLogin(provider: OAuthProvider): Promise<OAuthLoginResult> {
  const result = await WebBrowser.openAuthSessionAsync(
    `${API_BASE_URL}/auth/${provider}?client=mobile`,
    OAUTH_REDIRECT_URI,
  );
  if (result.type !== 'success') return { status: 'cancelled' };

  const { code, error } = readQuery(result.url);
  if (code) return { status: 'success', code };
  return { status: 'error', code: error ?? 'unknown' };
}

export type OAuthLinkResult =
  | { status: 'linked'; provider: string }
  | { status: 'error'; code: string }
  | { status: 'cancelled' };

/** Ouvre la page de consentement obtenue par `POST /users/me/oauth/:provider/start`. */
export async function openOAuthLink(consentUrl: string): Promise<OAuthLinkResult> {
  const result = await WebBrowser.openAuthSessionAsync(consentUrl, OAUTH_REDIRECT_URI);
  if (result.type !== 'success') return { status: 'cancelled' };

  const { linked, link_error: linkError } = readQuery(result.url);
  if (linked) return { status: 'linked', provider: linked };
  return { status: 'error', code: linkError ?? 'unknown' };
}
