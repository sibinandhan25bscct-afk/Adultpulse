import { StyleSheet } from 'react-native';

import { palette, radius, spacing, typography } from './tokens';

export const commonStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  screenContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  title: {
    ...typography.title,
    color: palette.text,
  },
  heading: {
    ...typography.heading,
    color: palette.text,
  },
  body: {
    ...typography.body,
    color: palette.textMuted,
  },
  label: {
    ...typography.label,
    color: palette.text,
  },
  muted: {
    ...typography.caption,
    color: palette.textMuted,
  },
  field: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: palette.surface,
    color: palette.text,
  },
  focusField: {
    borderColor: palette.primary,
  },
});
