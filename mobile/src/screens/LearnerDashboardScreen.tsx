import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { palette, spacing, typography } from '../theme/tokens';
import type { UserProfile } from '../types/profile';
import { LearningProgressScreen } from './LearningProgressScreen';
import { LearnerActivitiesScreen } from './LearnerActivitiesScreen';
import { GoalsScreen } from './GoalsScreen';
import { NotificationsScreen } from './NotificationsScreen';
import { LearnerProfileScreen } from './LearnerProfileScreen';

type Props = { profile: UserProfile; onSignOut: () => void };

export function LearnerDashboardScreen({ profile, onSignOut }: Props) {
  const [showProgress, setShowProgress] = useState(false);
  const [showActivities, setShowActivities] = useState(false);
  const [showGoals, setShowGoals] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  if (showProgress) return <LearningProgressScreen />;
  if (showActivities) return <LearnerActivitiesScreen />;
  if (showGoals) return <GoalsScreen />;
  if (showNotifications) return <NotificationsScreen />;
  if (showProfile) return <LearnerProfileScreen />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Learner dashboard" subtitle={`Welcome back, ${profile.full_name}.`} />
      <AppCard title="My learning">
        <Text style={styles.description}>Continue literacy learning, review progress, and view reminders.</Text>
        <Text style={styles.description}>Role: {profile.role}</Text>
      </AppCard>
      <AppButton label="View my progress" onPress={() => setShowProgress(true)} />
      <AppButton label="My learning activities" onPress={() => setShowActivities(true)} />
      <AppButton label="My goals and achievements" onPress={() => setShowGoals(true)} />
      <AppButton label="Notifications" onPress={() => setShowNotifications(true)} />
      <AppButton label="My profile" onPress={() => setShowProfile(true)} />
      <AppButton label="Sign out" variant="secondary" onPress={onSignOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  description: { ...typography.body, color: palette.textMuted },
});
