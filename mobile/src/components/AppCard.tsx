import { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette, radius, shadows, spacing, typography } from '../theme/tokens';

type AppCardProps = PropsWithChildren<{
  title?: string;
  footer?: ReactNode;
}>;

export function AppCard({ title, footer, children }: AppCardProps) {
  return (
    <View style={styles.card}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <View style={styles.content}>{children}</View>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: spacing.lg,
    ...shadows.card,
  },
  title: {
    ...typography.subtitle,
    color: palette.text,
    marginBottom: spacing.md,
  },
  content: {
    gap: spacing.md,
  },
  footer: {
    marginTop: spacing.lg,
  },
});
