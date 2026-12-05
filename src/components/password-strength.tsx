import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, spacing } from '@/constants/theme';
import { getPasswordStrength, type PasswordChecks } from '@/lib/password';

const RULES: { key: keyof PasswordChecks; label: string }[] = [
  { key: 'length', label: '12+ caractères' },
  { key: 'upper', label: 'Majuscule' },
  { key: 'lower', label: 'Minuscule' },
  { key: 'digit', label: 'Chiffre' },
  { key: 'special', label: 'Spécial' },
];

/** Jauge en 5 segments et liste des règles respectées, affichées dès la première saisie. */
export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const { checks, score, isValid } = getPasswordStrength(password);

  return (
    <View
      accessible
      accessibilityLabel={`Force du mot de passe : ${score} règles respectées sur 5`}
      style={styles.wrapper}>
      <View style={styles.bars}>
        {RULES.map((rule, index) => (
          <View
            key={rule.key}
            style={[
              styles.bar,
              score > index && styles.barOn,
              isValid && styles.barValid,
            ]}
          />
        ))}
      </View>
      <View style={styles.rules}>
        {RULES.map((rule) => (
          <AppText key={rule.key} variant="caption" color={checks[rule.key] ? 'accent' : 'textMuted'}>
            {rule.label}
          </AppText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  bars: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  bar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  barOn: {
    backgroundColor: colors.accent,
  },
  barValid: {
    backgroundColor: colors.new,
  },
  rules: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.sm + 2,
    rowGap: spacing.xs,
  },
});
