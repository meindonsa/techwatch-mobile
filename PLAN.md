# Plan : TechWatch mobile (Expo / React Native)

Ce fichier est la feuille de route de l'app mobile. Il est modifiable : ajoute, retire ou
reformule des tâches librement. Une tâche terminée est cochée (`[x]`) au fur et à mesure de
l'avancement.

- Webapp de référence : https://github.com/meindonsa/techwatch-webapp
- API : https://github.com/meindonsa/techwatch-api (voir `API.md` dans le projet Claude)
- Stack : Expo SDK 58, Expo Router, React 19.3, React Native 0.88, TypeScript
- Conventions : Conventional Commits, branches `borisaxel/…`, `npx expo install <paquet>` pour
  toute dépendance, `npx expo lint` et `npx tsc --noEmit` avant de déclarer une tâche terminée.

## Décisions à prendre

- [x] **Styles** : `StyleSheet` + tokens de thème, écrits à la main, sans bibliothèque de style
      (ni NativeWind ni autre). Décision du 02/12/2026.
- [x] **Cache et pagination des listes** : TanStack Query (`useInfiniteQuery`, cache, pull-to-refresh).
      Décision du 07/12/2026 (la phase 3 avait d'abord été livrée avec des hooks maison, remplacés).
- [ ] **Navigation** : onglet Sources dédié, ou puces en haut de l'accueil comme sur la webapp mobile.
- [ ] **Push** : dans le périmètre, ou seulement le WebSocket quand l'app est ouverte.
- [x] **OAuth** : paramètre côté API (redirection vers le scheme de l'app), pas de page relais. Décision du 07/12/2026 (API : branche `borisaxel/oauth-mobile-redirect`).
- [ ] **Filtre** `ALL/GAMING/TECH/CYBERSECURITY` (store `filter` de la webapp, pas vu utilisé dans
      les écrans) : le reprendre ou l'ignorer.
- [ ] **Identifiants** `com.meindonsa.techwatch` (iOS `bundleIdentifier`, Android `package`) : à
      confirmer avant la première publication, ils sont difficiles à changer ensuite.

## Correspondance webapp → mobile

| Webapp (Vue) | Mobile (Expo) |
| --- | --- |
| `shared/api/*Service.ts` + types | `src/lib/api/` : mêmes services et types, avec `fetch` natif (sans axios) |
| `axiosInstance.ts` (X-App-Token, Bearer, refresh sur 401) | `src/lib/api/client.ts` : même logique ; en cas d'échec du refresh la session est vidée et `Stack.Protected` ferme les écrans |
| `localStorage` (tokens, user) | `expo-secure-store` |
| Pinia `user` | Store de session externe (`src/lib/session.ts`) lu avec `useSession()` ; actions dans `src/lib/auth.ts` |
| Pinia `article` | TanStack Query (`useInfiniteQuery` pour les listes, `useQuery` pour un article) |
| Vue Router + garde `requiresAuth` | Expo Router, groupes `(auth)` / `(app)`, `Stack.Protected` |
| `Paginator` | Scroll infini (`useInfiniteQuery`, `index`/`size`, réponse `{objects, total}`) |
| Rail ou strip « Sources » | Onglet Sources + formulaire d'ajout en modale |
| `v-html` du résumé | Parseur HTML maison à liste blanche (`src/lib/html.ts`) + `HtmlContent`, sans WebView |
| Boxicons | `@expo/vector-icons` |
| Tailwind + tokens `--color-*` | Même palette dans `theme.ts` |
| Fraunces + Inter | `@expo-google-fonts/fraunces` et `inter` via `expo-font` |

## Structure d'écrans visée

```
src/app/
  _layout.tsx            providers + garde d'auth
  (auth)/  login, register, forgot-password, reset-password
  (app)/(tabs)/  index (Accueil), articles, sources, profile
  (app)/article/[id].tsx
  (app)/source/[id].tsx  articles d'une source
  (app)/add-source.tsx   modale
```

## Phase 0 : préparation

- [x] Supprimer le code de démo (écrans, composants, `reset-project`, images du template)
- [x] Réduire `_layout.tsx` et `index.tsx` à un squelette minimal
- [x] Fixer `userInterfaceStyle` sur `dark` (la webapp est uniquement sombre)
- [x] Retirer `web.output: server` et passer le fond du splash sur `#12151C`
- [x] Définir `name`, `ios.bundleIdentifier`, `android.package` (scheme `techwatchmobile` conservé)
- [x] Créer `.env.example` (`EXPO_PUBLIC_API_BASE_URL`, `EXPO_PUBLIC_API_SECRET_TOKEN`) et ignorer `.env`
- [x] Retirer les dépendances inutilisées (`@expo/ui`, `expo-glass-effect`, `expo-device`, `expo-symbols`)
- [x] `npx tsc --noEmit` passe
- [ ] Configurer ESLint : `npx expo lint` propose de le faire automatiquement, mais l'accès réseau
      nécessaire n'était pas disponible lors de la phase 0, à lancer en local
- [ ] Vérifier `npx expo start` sur un appareil ou un émulateur (non testé lors de la phase 0)

## Phase 1 : fondations

- [x] Thème : tokens de `CONTEXT/UI.md` de la webapp dans `src/constants/theme.ts` (couleurs, polices,
      espacements, rayons, tailles), thème sombre uniquement
- [x] Polices Fraunces (titres) et Inter (UI) via `@expo-google-fonts`, chargées dans le layout racine
- [x] Composants de base dans `src/components/` : `AppText`, `Button`, `Input`, `ConfirmDialog`,
      `Skeleton`, `ArticleItem` (+ `ArticleItemSkeleton`)
- [x] Client API (`fetch`) : en-têtes `X-App-Token` et `Authorization`, refresh sur 401 avec un seul
      refresh partagé entre les requêtes simultanées, gestion du 429 et des pannes réseau
- [x] Stockage sécurisé des tokens et de l'utilisateur (`expo-secure-store`, repli `localStorage` sur le web)
- [x] Session : store externe + redirection selon l'état de connexion (`Stack.Protected`,
      groupes `(auth)` et `(app)` avec écrans provisoires)
- [x] TanStack Query en place (`QueryClientProvider` dans le layout racine, cache vidé à la déconnexion)
- [ ] Vérifier sur un appareil ou un émulateur : polices, splash, écrans provisoires, composants
      (phase 1 vérifiée par `tsc`, l'export du bundle Android et des tests du client API sur
      `fetch` simulé, mais pas lancée sur un appareil)

## Phase 2 : authentification email / mot de passe

- [x] Login (`src/app/(auth)/login.tsx`) : validation, erreurs de l'API, lien « Mot de passe oublié ? »
- [x] Register (`register.tsx`) : comme la webapp, le compte créé revient sur le login avec l'email
      prérempli et un message de confirmation
- [x] Mot de passe oublié (`forgot-password.tsx`) : état « lien envoyé », renvoi bloqué 60 s
- [x] Réinitialisation du mot de passe (`reset-password.tsx`) : accepte le token d'un lien profond
      (`techwatchmobile://reset-password?token=…`) ou le lien/code de l'email collé dans le champ
- [x] Règles de mot de passe (12+ caractères, majuscule, minuscule, chiffre, spécial) et indicateur de force
- [x] Gestion des erreurs API et du 429 (message de l'API, ou texte de repli ; réseau coupé signalé)
- [ ] Boutons OAuth Google / GitHub sur login et register : phase 6
- [ ] Lien de l'email de reset : il ouvre la webapp dans le navigateur (voir « Changements côté API »).
      En attendant, l'utilisateur colle le lien ou le code reçu dans l'écran de réinitialisation
- [ ] Vérifier sur un appareil ou un émulateur : clavier (champs masqués ou non), enchaînement des champs,
      gestionnaire de mots de passe, écran initial du groupe `(auth)` (phase 2 vérifiée par `tsc`, l'export
      du bundle Android et des tests de la logique pure, mais pas lancée sur un appareil)

## Phase 3 : lecture

- [x] Accueil (5 derniers articles)
- [x] Articles en scroll infini
- [x] Recherche (`searchKey`, anti-rebond 350 ms)
- [x] Détail d'un article (résumé HTML rendu et assaini)
- [x] Lien « Lire l'original » avec `expo-web-browser`
- [x] Pull-to-refresh, états vides et erreurs, skeletons
- [ ] Vérifié sur appareil ou émulateur (`npx expo start`) : à faire de ton côté

Décisions de la phase :

- Cache et pagination avec **TanStack Query** (décision du 07/12/2026) : `useArticles` (`useInfiniteQuery`) et `useArticle` (`useQuery`, article affiché tout de suite depuis les listes déjà en cache). Les hooks maison de la première version ont été supprimés.
- Le HTML des résumés (flux tiers) est rendu par un parseur maison à liste blanche, sans WebView ; seuls les liens http(s) et mailto sont gardés.
- Recherche uniquement dans l'onglet Articles.
- Barre d'onglets sans icônes (pas de bibliothèque d'icônes) : Accueil, Articles, Profil. Le Profil garde la déconnexion provisoire jusqu'à la phase 5.
- Le cache de requêtes est vidé à la déconnexion (`queryClient.clear()` dans `session.clear`), et les listes se rechargent quand l'app repasse au premier plan.

## Phase 4 : sources

- [x] Icônes : `@expo/vector-icons` (Ionicons) via le composant `Icon`, utilisées dans la barre d'onglets
- [x] Liste des sources (onglet Sources : nom, nombre d'articles, pull-to-refresh, squelettes, état vide)
- [x] Ajout d'une source (modale `add-source`, validation `isSourceUrl` = `isUrl` de la webapp, détection RSS côté API)
- [x] Désabonnement avec confirmation
- [x] Écran « articles d'une source » (`/articles/:username/feed/:feedId`, défilement infini)
- [ ] Vérifié sur appareil ou émulateur : à faire de ton côté (clavier de la modale, icônes des onglets)

Décisions de la phase :

- Onglet **Sources** dédié (choix par défaut de la décision « Navigation », modifiable).
- L'adresse saisie sans protocole (`blog.exemple.com`) est envoyée en `https://…` ; la webapp envoyait le texte tel quel.
- Après un ajout ou un désabonnement, les listes d'articles en cache sont rechargées.

## Phase 5 : profil

- [x] Affichage et modification du nom (modification en place, mise à jour de la session)
- [x] Changement de mot de passe (mêmes règles et messages que la webapp ; message dédié pour un compte OAuth sans mot de passe, via `GET /users/me/oauth`)
- [x] Déconnexion
- [x] Suppression du compte (confirmation, puis session vidée)
- [ ] Vérifié sur appareil ou émulateur : à faire de ton côté (clavier sur le formulaire, suppression d'un compte de test)

Notes de la phase :

- La liste des comptes liés et la liaison Google/GitHub du profil restent en phase 6.
- Un compte sans mot de passe doit passer par « Mot de passe oublié » (comme sur la webapp).

> **Fin de la phase 5 : MVP équivalent à la webapp, sans OAuth ni temps réel.**

## Phase 6 : OAuth Google / GitHub (touche l'API)

- [x] API : redirection mobile après le callback (`GET /auth/:provider?client=mobile`, puis `techwatchmobile://oauth/callback?code=…`) ; branche `borisaxel/oauth-mobile-redirect` de `techwatch-api`, **à merger et déployer avant de tester**
- [x] App : `WebBrowser.openAuthSessionAsync` puis `POST /auth/oauth/exchange` (boutons « Continuer avec Google / GitHub » sur login et register)
- [x] Liste des comptes liés dans le profil (`GET /users/me/oauth`)
- [x] Liaison depuis le profil (`POST /users/me/oauth/:provider/start` avec `client: 'mobile'`) et retour `/link?linked=` / `?link_error=`
- [x] Dissociation (`DELETE /users/me/oauth/:provider`, bouton désactivé s'il ne reste pas d'autre moyen de connexion)
- [x] Messages d'erreur OAuth (repris de `oauthErrors.ts`, dans `src/lib/oauth-errors.ts`)
- [ ] Tester en development build (le scheme `techwatchmobile://` n'existe pas dans Expo Go) : à faire de ton côté

Décisions de la phase :

- L'app n'envoie jamais l'URL de retour : l'API n'utilise que `MOBILE_REDIRECT_URI` (défaut `techwatchmobile://oauth`), ce qui évite une redirection ouverte.
- Les URL de retour déclarées chez Google et GitHub ne changent pas : elles pointent toujours vers l'API.
- Pour essayer dans Expo Go, définir côté API `MOBILE_REDIRECT_URI=exp://<ip>:8081/--/oauth` et changer `OAUTH_REDIRECT_URI` dans `src/lib/oauth.ts`.
- Une connexion OAuth consomme 3 requêtes de la limite `/auth/*` (10 par minute).

## Phase 7 : temps réel

> Le WebSocket était volontairement commenté côté API (`/ws/:username`) et côté webapp depuis le
> 01/12/2026. Il est réactivé **côté API** par la branche `borisaxel/reactivate-websocket` (à merger
> et déployer avant de tester). La webapp reste inchangée : son WebSocket reste désactivé.

- [x] WebSocket vers `wss://…/ws/:username?token=` ; `new_articles` recharge les listes d'articles et les sources (`src/lib/realtime.ts`, `useRealtime`, regroupé sur 1 s)
- [x] Fermer la socket en arrière-plan, reconnecter au retour (`AppState`) ; le token est renouvelé avant la connexion s'il est expiré
- [x] Reconnexion avec backoff (1 s à 30 s, avec un peu de hasard), ping toutes les 25 s et reconnexion si rien n'est reçu en 60 s
- [ ] Vérifié sur appareil : à faire de ton côté (ajouter une source, attendre le cron, voir la liste se mettre à jour)
- [ ] (Optionnel, non commencé) Notifications push avec `expo-notifications` : table de tokens d'appareils et
      envoi depuis le cron côté API. Hors périmètre tant que la décision « Push » n'est pas prise.

Décisions de la phase :

- L'API gère maintenant **plusieurs connexions par utilisateur** (web + mobile) : avant, une seconde connexion remplaçait la première, puis sa fermeture coupait la nouvelle.
- Le token n'est vérifié qu'à l'ouverture (access token de 15 min) : une connexion déjà ouverte survit à son expiration, une reconnexion renouvelle le token d'abord.
- Pas d'indicateur visuel de connexion : la liste se met simplement à jour.

## Phase 8 : finitions et release

- [x] Cache hors ligne (persistance TanStack Query) : fichier dans le dossier de cache, 24 h,
      articles et sources uniquement, vidé à la déconnexion
- [x] Icône, icône adaptative Android et splash aux couleurs de la marque (logo RSS orange)
- [x] Accessibilité : contrastes vérifiés (AA, ≥ 4,5:1), police système plafonnée à 150 %,
      écran d'erreur global (`ErrorBoundary`) ; labels des boutons-icônes en place depuis la phase 4
- [x] Profils EAS (`development`, `preview`, `production`) et variables d'environnement par profil ;
      HTTP en clair seulement en `development`
- [x] Tests unitaires (`npm test`) : HTML, URL, formats, validation, mot de passe, token, query
      string OAuth, client WebSocket
- [ ] À vérifier sur appareil : cache hors ligne, icône/splash, OAuth, temps réel
- [ ] Publication sur les stores

## Changements côté API à prévoir

- [ ] Redirection OAuth vers l'app mobile (phase 6)
- [ ] Lien de réinitialisation de mot de passe : garder le reset sur le web au début, ou
      configurer Universal Links / App Links
- [ ] (Si push retenu) table de tokens d'appareils et envoi depuis le cron
- [ ] Documenter dans `API.md` les routes utilisées par la webapp mais absentes du tableau :
      `GET/PATCH/DELETE /users/me`, `PATCH /users/me/password`, `GET /articles/:id`,
      `POST /auth/forgot-password`, `POST /auth/reset-password`

## Points d'attention

- `X-App-Token` : dans un bundle mobile le secret est extractable (comme `VITE_` côté webapp).
  C'est de l'identification d'application, pas de la sécurité.
- Refresh du token : la webapp n'empêche pas plusieurs refresh simultanés, mettre les requêtes en
  file sur mobile.
- Développement local en HTTP : Android bloque le trafic en clair (`expo-build-properties` ou
  tunnel HTTPS).
- Bugs de la webapp à ne pas copier : les puces de sources pointent vers `/feed/:id` (route
  inexistante) et le login fait `router.push('/home')` alors que l'accueil est `/`.
- `AGENTS.md` : lire la doc Expo SDK 58 avant tout code touchant Expo ou React Native, et vérifier
  la compatibilité des bibliothèques (NativeWind, etc.).
