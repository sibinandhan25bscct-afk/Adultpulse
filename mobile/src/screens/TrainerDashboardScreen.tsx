import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { palette, spacing, typography } from '../theme/tokens';
import type { UserProfile } from '../types/profile';
import { LearnerManagementScreen } from './LearnerManagementScreen';
import { AttendanceScreen } from './AttendanceScreen';
import { AttendanceHistoryScreen } from './AttendanceHistoryScreen';
import { LiteracyAssessmentScreen } from './LiteracyAssessmentScreen';
import { ActivityAssignmentScreen } from './ActivityAssignmentScreen';
import { GoalsScreen } from './GoalsScreen';
import { NotificationsScreen } from './NotificationsScreen';
import { ReportsScreen } from './ReportsScreen';

type Props = { profile: UserProfile; onSignOut: () => void };

export function TrainerDashboardScreen({ profile, onSignOut }: Props) {
  const [manageLearners, setManageLearners] = useState(false);
  const [attendance, setAttendance] = useState(false);
  const [attendanceHistory, setAttendanceHistory] = useState(false);
  const [assessments, setAssessments] = useState(false);
  const [activities, setActivities] = useState(false);
  const [goals, setGoals] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [reports, setReports] = useState(false);
  if (manageLearners) return <LearnerManagementScreen />;
  if (attendance) return <AttendanceScreen />;
  if (attendanceHistory) return <AttendanceHistoryScreen />;
  if (assessments) return <LiteracyAssessmentScreen />;
  if (activities) return <ActivityAssignmentScreen />;
  if (goals) return <GoalsScreen trainerView />;
  if (notifications) return <NotificationsScreen />;
  if (reports) return <ReportsScreen />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Trainer dashboard" subtitle={`Welcome back, ${profile.full_name}.`} />
      <AppCard title="Trainer workspace">
        <Text style={styles.description}>Manage learner attendance, learning content, and progress.</Text>
        <Text style={styles.description}>Role: {profile.role}</Text>
      </AppCard>
      <AppButton label="Manage learners" onPress={() => setManageLearners(true)} />
      <AppButton label="Mark attendance" onPress={() => setAttendance(true)} />
      <AppButton label="Attendance history" onPress={() => setAttendanceHistory(true)} />
      <AppButton label="Literacy assessments" onPress={() => setAssessments(true)} />
      <AppButton label="Assign learning activities" onPress={() => setActivities(true)} />
      <AppButton label="Manage learner goals" onPress={() => setGoals(true)} />
      <AppButton label="Notifications" onPress={() => setNotifications(true)} />
      <AppButton label="Reports and analysis" onPress={() => setReports(true)} />
      <AppButton label="Sign out" variant="secondary" onPress={onSignOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  description: { ...typography.body, color: palette.textMuted },
});
