import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { getCurrentProfile } from '../services/profile';
import { palette, spacing, typography } from '../theme/tokens';
import type { UserProfile } from '../types/profile';
import type { AdultPulseRole } from '../types/profile';

type DashboardScreenProps = {
  onSignOut: () => void;
};

const dashboardCopy: Record<
  AdultPulseRole,
  { title: string; description: string }
> = {
  admin: {
    title: 'Administrator dashboard',
    description: 'Manage users, roles, attendance, learning activity, and system updates.',
  },
  trainer: {
    title: 'Trainer dashboard',
    description: 'Manage learner attendance, learning content, and progress monitoring.',
  },
  learner: {
    title: 'Learner dashboard',
    description: 'Continue your learning, review progress, and receive helpful reminders.',
  },
};

export function DashboardScreen({ onSignOut }: DashboardScreenProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    getCurrentProfile()
      .then(setProfile)
      .catch(() => setProfile(null));
  }, []);

  const role = profile?.role ?? 'learner';
  const copy = dashboardCopy[role];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader
        title={copy.title}
        subtitle={`Welcome back, ${profile?.full_name ?? 'AdultPulse user'}.`}
      />
      <AppCard title="Today">
        <Text style={styles.description}>
          {copy.description}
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
