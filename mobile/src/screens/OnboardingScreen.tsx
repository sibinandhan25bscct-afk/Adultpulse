import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { palette, spacing, typography } from '../theme/tokens';

type OnboardingScreenProps = {
  onComplete: () => void;
};

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Attendance taking',
      description: 'Record attendance quickly and keep reliable participation records.',
    },
    {
      title: 'Literacy learning',
      description: 'Explore guided learning activities designed to build confidence and skills.',
    },
    {
      title: 'Progress monitoring',
      description: 'View clear progress over time and celebrate meaningful milestones.',
    },
    {
      title: 'Notifications',
      description: 'Receive helpful reminders and updates, while keeping control of alerts.',
    },
  ];

  const current = steps[step];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <ScreenHeader
        title="How AdultPulse helps"
        subtitle="Take a quick tour of the key features."
      />
      <View style={styles.progressRow} accessibilityLabel={`Step ${step + 1} of ${steps.length}`}>
        {steps.map((item, index) => (
          <View
            key={item.title}
            style={[styles.progress, index <= step && styles.progressActive]}
          />
        ))}
      </View>
      <AppCard title={current.title}>
        <Text style={styles.description}>{current.description}</Text>
      </AppCard>
      <AppButton
        label={step === steps.length - 1 ? 'Continue' : 'Next'}
        onPress={() => {
          if (step === steps.length - 1) {
            onComplete();
          } else {
            setStep((value) => value + 1);
          }
        }}
      />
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
  progressRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  progress: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
  },
  progressActive: {
    backgroundColor: palette.primary,
  },
  description: {
    ...typography.body,
    color: palette.textMuted,
  },
});
