import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { palette, spacing, typography } from '../theme/tokens';

type OnboardingScreenProps = {
  onContinue: () => void;
};

export function OnboardingScreen({ onContinue }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Welcome to AdultPulse',
      description: 'A calm, private place to track wellbeing and stay in control.',
    },
    {
      title: 'Build a healthy routine',
      description: 'Use simple check-ins and supportive insights to keep moving forward.',
    },
  ];

  const current = steps[step];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <ScreenHeader
        title="Get started"
        subtitle="A few moments to make AdultPulse yours."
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
        label={step === steps.length - 1 ? 'Continue to sign in' : 'Next'}
        onPress={() => {
          if (step === steps.length - 1) {
            onContinue();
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
