import { Tabs } from 'expo-router';

import { Icon, type IconName } from '@/components/icon';
import { colors, fontSize, fonts } from '@/constants/theme';

function tabIcon(active: IconName, inactive: IconName) {
  return function TabIcon({ focused }: { focused: boolean }) {
    return <Icon name={focused ? active : inactive} size={22} color={focused ? 'accent' : 'textMuted'} />;
  };
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.sansSemiBold, fontSize: fontSize.caption },
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: tabIcon('home', 'home-outline') }} />
      <Tabs.Screen name="articles" options={{ title: 'Articles', tabBarIcon: tabIcon('newspaper', 'newspaper-outline') }} />
      <Tabs.Screen name="sources" options={{ title: 'Sources', tabBarIcon: tabIcon('radio', 'radio-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: tabIcon('person', 'person-outline') }} />
    </Tabs>
  );
}
