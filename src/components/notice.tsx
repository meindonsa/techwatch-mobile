import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, radius, spacing } from '@/constants/theme';

type NoticeProps = {
  message: string;
  /** `error` : bandeau rouge d'erreur de formulaire ; `success` : confirmation verte. */
  tone?: 'error' | 'success';
};

/** Bandeau de message sous un formulaire (annoncé par les lecteurs d'écran). */
export function Notice({ message, tone = 'error' }: NoticeProps) {
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
      style={[styles.box, tone === 'error' ? styles.error : styles.success]}>
      <AppText variant="small" color={tone === 'error' ? 'danger' : 'new'} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  error: {
    backgroundColor: 'rgba(240, 85, 77, 0.1)',
    borderColor: 'rgba(240, 85, 77, 0.35)',
  },
  success: {
    backgroundColor: 'rgba(95, 217, 138, 0.1)',
    borderColor: 'rgba(95, 217, 138, 0.35)',
  },
  text: {
    textAlign: 'center',
  },
});
