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
npx tsc --noEmit    # vérification des types
npx expo-doctor     # diagnostic du projet
```

## Projets liés

- Webapp : https://github.com/meindonsa/techwatch-webapp
- API : https://github.com/meindonsa/techwatch-api
