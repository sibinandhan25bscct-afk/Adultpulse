import { ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { palette, spacing, typography } from '../theme/tokens';

type DashboardScreenProps = {
  onSignOut: () => void;
};

export function DashboardScreen({ onSignOut }: DashboardScreenProps) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader
        title="Your dashboard"
        subtitle="Welcome back. This is your secure AdultPulse space."
      />
      <AppCard title="Today">
        <Text style={styles.description}>
          Your wellbeing overview and personalized activity will appear here.
        </Text>
      </AppCard>
      <AppButton label="Sign out" variant="secondary" onPress={onSignOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  description: {
    ...typography.body,
    color: palette.textMuted,
  },
});
