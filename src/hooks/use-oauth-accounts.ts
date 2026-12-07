import { useQuery } from '@tanstack/react-query';

import { usersApi } from '@/lib/api/users';

export const oauthAccountsKey = (username: string) => ['oauth-accounts', username] as const;

/** Comptes Google/GitHub liés et présence d'un mot de passe (`GET /users/me/oauth`). */
export function useOAuthAccounts(username: string) {
  return useQuery({
    queryKey: oauthAccountsKey(username),
    queryFn: ({ signal }) => usersApi.getOAuthAccounts(signal),
    enabled: username !== '',
  });
}
