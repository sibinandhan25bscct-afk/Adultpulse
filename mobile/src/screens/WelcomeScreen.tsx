import { ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { palette, spacing, typography } from '../theme/tokens';

type WelcomeScreenProps = {
  onContinue: () => void;
};

export function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader
        title="Welcome to AdultPulse"
        subtitle="A supportive place to learn, participate, and keep moving forward."
      />
      <AppCard title="Everything you need">
        <Text style={styles.description}>
          Discover simple tools for attendance taking, literacy learning,
          progress monitoring, and timely notifications.
        </Text>
      </AppCard>
      <AppButton label="Get started" onPress={onContinue} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  description: {
    ...typography.body,
    color: palette.textMuted,
  },
});
