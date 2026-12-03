import { request } from '@/lib/api/client';
import type { Article, Page, PageParams } from '@/lib/api/types';
import { session } from '@/lib/session';

function requireUsername(): string {
  const username = session.getUser()?.username;
  if (!username) throw new Error('Aucun utilisateur connecté.');
  return username;
}

export const articlesApi = {
  list: (params: PageParams & { searchKey?: string } = {}, signal?: AbortSignal) =>
    request<Page<Article>>(`/articles/${requireUsername()}/articles`, { query: params, signal }),

  listByFeed: (feedId: number, params: PageParams = {}, signal?: AbortSignal) =>
    request<Page<Article>>(`/articles/${requireUsername()}/feed/${feedId}`, { query: params, signal }),

  get: (id: number | string, signal?: AbortSignal) => request<Article>(`/articles/${id}`, { signal }),
};
