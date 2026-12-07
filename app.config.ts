import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Complète `app.json`. Seul le profil EAS `development` (et le serveur local) autorise le trafic
 * HTTP en clair, pour joindre une API lancée sur l'ordinateur (`http://192.168.x.x:3000`).
 * Les builds `preview` et `production` n'acceptent que HTTPS.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const profile = process.env.EAS_BUILD_PROFILE;
  const allowCleartext = profile === undefined || profile === 'development';

  const plugins: NonNullable<ExpoConfig['plugins']> = [...(config.plugins ?? [])];
  if (allowCleartext) {
    plugins.push(['expo-build-properties', { android: { usesCleartextTraffic: true } }]);
  }

  return {
    ...config,
    name: config.name ?? 'Tech-watch',
    slug: config.slug ?? 'techwatch-mobile',
    plugins,
    ios: {
      ...config.ios,
      infoPlist: {
        ...config.ios?.infoPlist,
        ...(allowCleartext ? { NSAppTransportSecurity: { NSAllowsLocalNetworking: true, NSAllowsArbitraryLoads: true } } : {}),
      },
    },
  };
};
