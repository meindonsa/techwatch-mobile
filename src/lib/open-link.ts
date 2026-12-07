import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

import { colors } from '@/constants/theme';

/** Ouvre un lien externe : navigateur intégré à l'app pour le web, app de messagerie pour mailto. */
export async function openLink(url: string): Promise<void> {
  try {
    if (url.toLowerCase().startsWith('mailto:')) {
      await Linking.openURL(url);
      return;
    }
    await WebBrowser.openBrowserAsync(url, {
      toolbarColor: colors.bg,
      controlsColor: colors.accent,
    });
  } catch (error) {
    console.warn('[open-link] ouverture impossible', error);
  }
}
