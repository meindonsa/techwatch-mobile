# TechWatch mobile

Application mobile (Expo / React Native) de TechWatch : suivre les flux RSS/Atom de ses sites
préférés et recevoir les nouveaux articles.

L'avancement et la feuille de route sont dans [PLAN.md](./PLAN.md).

## Démarrer

```bash
npm install
cp .env.example .env   # puis renseigner l'URL de l'API et le token d'application
npx expo start
```

## Commandes

```bash
npx expo start      # serveur de développement
npx expo lint       # lint
npm run typecheck   # vérification des types (app + tests)
npm test            # tests unitaires (runner intégré de Node, sans dépendance)
npx expo-doctor     # diagnostic du projet
```

## Release (EAS)

Prérequis : un compte [Expo](https://expo.dev) et `npm i -g eas-cli` puis `eas login`.

1. **Lier le projet** : `eas init` (ajoute `extra.eas.projectId` et `owner` dans `app.json`).
2. **Renseigner l'API** dans `eas.json` : remplacer `https://REMPLACER-PAR-L-URL-DE-L-API` dans les
   profils `preview` et `production` (et l'IP locale du profil `development` si elle change).
3. **Secret d'application** (jamais dans `eas.json`) :
   `eas env:create --name EXPO_PUBLIC_API_SECRET_TOKEN --value <token> --visibility sensitive --environment preview --environment production --environment development`
   (le token finit dans le bundle : c'est de l'identification, pas de la sécurité).
4. **Build de développement** (obligatoire pour l'OAuth : le schéma `techwatchmobile://` ne marche
   pas dans Expo Go) : `eas build --profile development --platform android`, puis `npx expo start --dev-client`.
5. **Build de test** (APK interne) : `eas build --profile preview --platform android`.
6. **Build de production** : `eas build --profile production --platform all` ; la version de build est
   incrémentée automatiquement (`appVersionSource: remote`).
7. **Soumission** : `eas submit --profile production --platform android|ios`.

Le trafic HTTP en clair n'est autorisé que dans le profil `development` (voir `app.config.ts`) :
`preview` et `production` exigent une API en HTTPS.

### Checklist avant publication

- Identifiants confirmés : `com.meindonsa.techwatch` (iOS et Android) ; ils ne changent plus après publication.
- Comptes développeur Apple (99 $/an) et Google Play (25 $, une fois).
- URL de politique de confidentialité, captures d'écran, description et catégorie de la fiche.
- Tester sur appareil : cache hors ligne, icône et splash, OAuth (connexion et liaison), temps réel,
  mode avion, agrandissement de la police système.

## Projets liés

- Webapp : https://github.com/meindonsa/techwatch-webapp
- API : https://github.com/meindonsa/techwatch-api
