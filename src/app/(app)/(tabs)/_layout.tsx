import { Tabs } from 'expo-router';

import { colors, fontSize, fonts } from '@/constants/theme';

/** Barre d'onglets sans icônes (aucune bibliothèque d'icônes) : le libellé est centré. */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.sansSemiBold, fontSize: fontSize.small },
        tabBarItemStyle: { justifyContent: 'center' },
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="articles" options={{ title: 'Articles' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
    </Tabs>
  );
}
