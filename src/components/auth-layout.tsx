import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { BrandMark } from '@/components/brand-mark';
import { colors, spacing } from '@/constants/theme';

type AuthLayoutProps = {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
};

/** Gabarit commun des écrans d'authentification : marque, titre, formulaire centré. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}>
          <View style={styles.card}>
            <View style={styles.brand}>
              <BrandMark />
              <AppText variant="subheading">Tech-watch</AppText>
            </View>
            <AppText variant="heading" accessibilityRole="header" style={styles.centered}>
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="small" color="textMuted" style={[styles.centered, styles.subtitle]}>
                {subtitle}
              </AppText>
            ) : null}
            <View style={styles.body}>{children}</View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 380,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm + 4,
    marginBottom: spacing.xl,
  },
  centered: {
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  body: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
});
