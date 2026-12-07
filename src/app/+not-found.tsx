import { Redirect } from 'expo-router';

import { useSession } from '@/hooks/use-session';

/**
 * Au lancement l'URL est « / ». Déconnecté, l'accueil (`(app)/(tabs)/index`) est protégé et
 * aucun écran du groupe `(auth)` n'est à la racine : Expo Router affichait « Unmatched Route ».
 * On renvoie alors vers la connexion ; connecté, vers l'accueil (aussi pour un lien profond inconnu).
 */
export default function NotFound() {
  const { isAuthenticated } = useSession();
  return <Redirect href={isAuthenticated ? '/' : '/login'} />;
}
