import { request } from '@/lib/api/client';
import type { Feed, NewSource } from '@/lib/api/types';
import { session } from '@/lib/session';

function requireUsername(): string {
  const username = session.getUser()?.username;
  if (!username) throw new Error('Aucun utilisateur connecté.');
  return username;
}

export const sourcesApi = {
  list: (signal?: AbortSignal) => request<Feed[]>(`/feeds/by-username/${requireUsername()}`, { signal }),

  create: (source: NewSource) => request(`/feeds/${requireUsername()}`, { method: 'POST', body: source }),

  unsubscribe: (feedId: number) => request(`/feeds/${feedId}/users/${requireUsername()}`, { method: 'DELETE' }),
};
