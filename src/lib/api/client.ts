import { API_BASE_URL, API_SECRET_TOKEN, API_TIMEOUT_MS } from '@/lib/config';
import { session } from '@/lib/session';

/**
 * Client HTTP de l'API TechWatch, basé sur `fetch` (pas de dépendance).
 * Reprend la logique de `axiosInstance.ts` de la webapp :
 *  - en-tête `X-App-Token: cs <token>` sur chaque requête, `Authorization: Bearer` si connecté ;
 *  - sur 401, un seul refresh du token (partagé entre les requêtes simultanées), puis rejeu ;
 *  - si le refresh est refusé, la session est vidée et les écrans protégés se ferment ;
 *  - les endpoints d'auth sans session renvoient leur 401 tel quel (« identifiants invalides »).
 */

const ANONYMOUS_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/oauth/exchange',
];

export class ApiError extends Error {
  /** Code HTTP, ou 0 si le serveur est injoignable (réseau, délai dépassé). */
  readonly status: number;
  /** Secondes à attendre avant de réessayer (429), si l'API l'indique. */
  readonly retryAfter?: number;
  /** Code applicatif de l'API (`last_login_method`, `provider_already_linked`…), quand elle en donne un. */
  readonly code?: string;

  constructor(status: number, message: string, retryAfter?: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryAfter = retryAfter;
    this.code = code;
  }

  get isNetworkError() {
    return this.status === 0;
  }

  get isRateLimited() {
    return this.status === 429;
  }
}

type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') params.append(key, String(value));
  }
  const queryString = params.toString();
  return `${API_BASE_URL}${path}${queryString ? `?${queryString}` : ''}`;
}

function buildHeaders(accessToken: string | null, hasBody: boolean) {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (hasBody) headers['Content-Type'] = 'application/json';
  if (API_SECRET_TOKEN) headers['X-App-Token'] = `cs ${API_SECRET_TOKEN}`;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return headers;
}

/** fetch avec délai maximal ; toute panne réseau devient une ApiError de statut 0. */
async function fetchWithTimeout(url: string, init: RequestInit, signal?: AbortSignal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (signal?.aborted) throw error; // annulation voulue par l'appelant : on la laisse passer
    throw new ApiError(0, 'Impossible de joindre le serveur. Vérifiez votre connexion.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  const data = await readBody(response);
  const apiMessage =
    data && typeof data === 'object' && 'error' in data ? String((data as { error: unknown }).error) : null;
  const apiCode =
    data && typeof data === 'object' && typeof (data as { code?: unknown }).code === 'string'
      ? (data as { code: string }).code
      : undefined;
  const retryAfterHeader = Number.parseInt(response.headers.get('retry-after') ?? '', 10);
  const retryAfter = Number.isFinite(retryAfterHeader) ? retryAfterHeader : undefined;

  if (response.status === 429) {
    const wait = retryAfter ? ` Réessayez dans ${retryAfter} s.` : ' Réessayez dans un instant.';
    return new ApiError(429, apiMessage ?? `Trop de requêtes.${wait}`, retryAfter, apiCode);
  }
  return new ApiError(response.status, apiMessage ?? `Erreur ${response.status}`, retryAfter, apiCode);
}

let refreshInFlight: Promise<string> | null = null;

/** Un seul refresh à la fois : les requêtes qui échouent en même temps attendent le même. */
function refreshAccessToken(): Promise<string> {
  refreshInFlight ??= doRefresh().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function doRefresh(): Promise<string> {
  const refreshToken = session.getRefreshToken();
  if (!refreshToken) {
    await session.clear();
    throw new ApiError(401, 'Session expirée. Veuillez vous reconnecter.');
  }

  // Si le réseau est coupé, fetchWithTimeout lève une ApiError(0) et la session est conservée :
  // l'utilisateur pourra réessayer. Elle n'est vidée que si le serveur refuse le refresh.
  const response = await fetchWithTimeout(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: buildHeaders(null, true),
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    await session.clear();
    throw await toApiError(response);
  }

  const data = (await readBody(response)) as { accessToken?: string } | undefined;
  if (!data?.accessToken) {
    await session.clear();
    throw new ApiError(401, 'Session expirée. Veuillez vous reconnecter.');
  }
  await session.setAccessToken(data.accessToken);
  return data.accessToken;
}

export async function request<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal } = options;
  const isAnonymous = ANONYMOUS_PATHS.some((anonymousPath) => path.startsWith(anonymousPath));
  const url = buildUrl(path, query);
  const payload = body === undefined ? undefined : JSON.stringify(body);

  const send = (accessToken: string | null) =>
    fetchWithTimeout(
      url,
      { method, headers: buildHeaders(accessToken, payload !== undefined), body: payload },
      signal,
    );

  let response = await send(isAnonymous ? null : session.getAccessToken());

  if (response.status === 401 && !isAnonymous) {
    const newAccessToken = await refreshAccessToken();
    response = await send(newAccessToken);
  }

  if (!response.ok) throw await toApiError(response);
  return (await readBody(response)) as T;
}
