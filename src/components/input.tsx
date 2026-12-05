import { useState, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, fontSize, fonts, hitTarget, radius, spacing } from '@/constants/theme';

export type InputProps = TextInputProps & {
  label?: string;
  error?: string | null;
  /** Référence du TextInput, pour passer d'un champ au suivant avec `focus()`. */
  inputRef?: Ref<TextInputInstance>;
};

/** Champ de saisie. Avec `secureTextEntry`, un bouton « Afficher / Masquer » est ajouté. */
export function Input({ label, error, inputRef, secureTextEntry, style, onFocus, onBlur, ...rest }: InputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const isPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      {label ? (
        <AppText variant="caption" color="textMuted" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View style={[styles.field, focused && styles.fieldFocused, error ? styles.fieldError : null]}>
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
          cursorColor={colors.accent}
          keyboardAppearance="dark"
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={isPassword && hidden}
          style={[styles.input, style]}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...rest}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Afficher le mot de passe' : 'Masquer le mot de passe'}
            hitSlop={8}
            onPress={() => setHidden((value) => !value)}
            style={styles.toggle}>
            <AppText variant="caption" color="accent">
              {hidden ? 'Afficher' : 'Masquer'}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="small" color="danger" accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
  },
  label: {
    marginBottom: spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: hitTarget + 4,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  fieldFocused: {
    borderColor: colors.accent,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: fontSize.body,
    color: colors.text,
  },
  toggle: {
    marginLeft: spacing.sm,
    justifyContent: 'center',
  },
  error: {
    marginTop: spacing.xs,
  },
});
