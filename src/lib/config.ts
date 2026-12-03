/**
 * Configuration lue dans `.env` (voir `.env.example`).
 * Les variables `EXPO_PUBLIC_*` sont embarquées dans le bundle : le token d'application
 * identifie l'app auprès de l'API, il ne constitue pas un secret.
 */
export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000').replace(
  /\/+$/,
  '',
);

export const API_SECRET_TOKEN = process.env.EXPO_PUBLIC_API_SECRET_TOKEN ?? '';

/** Délai maximal d'une requête vers l'API, en millisecondes. */
export const API_TIMEOUT_MS = 30_000;
