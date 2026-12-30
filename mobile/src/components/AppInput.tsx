import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { palette, spacing, typography } from '../theme/tokens';

type AppInputProps = TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
};

export function AppInput({ label, error, hint, ...inputProps }: AppInputProps) {
  const [focused, setFocused] = useState(false);
  const describedBy = error ? `${inputProps.nativeID}-error` : hint ? `${inputProps.nativeID}-hint` : undefined;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        accessibilityState={{ disabled: inputProps.editable === false }}
        accessibilityHint={hint}
        aria-describedby={describedBy}
        onFocus={(event) => {
          setFocused(true);
          inputProps.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          inputProps.onBlur?.(event);
        }}
        style={[
          styles.input,
          focused && styles.focused,
          Boolean(error) && styles.invalid,
          inputProps.style,
        ]}
      />
      {error ? (
        <Text nativeID={`${inputProps.nativeID}-error`} style={styles.error}>
          {error}
        </Text>
      ) : hint ? (
        <Text nativeID={`${inputProps.nativeID}-hint`} style={styles.hint}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    ...typography.label,
    color: palette.text,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    backgroundColor: palette.surface,
    color: palette.text,
    fontSize: typography.body.fontSize,
  },
  focused: {
    borderColor: palette.primary,
  },
  invalid: {
    borderColor: palette.error,
  },
  hint: {
    ...typography.caption,
    color: palette.textMuted,
  },
  error: {
    ...typography.caption,
    color: palette.error,
  },
});
