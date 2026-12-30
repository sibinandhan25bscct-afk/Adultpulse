import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { supabase } from '../services/supabase';
import { palette, spacing, typography } from '../theme/tokens';
import type { UserProfile } from '../types/profile';
import { LearnerManagementScreen } from './LearnerManagementScreen';
import { TrainerManagementScreen } from './TrainerManagementScreen';
import { LearningCentreManagementScreen } from './LearningCentreManagementScreen';
import { AttendanceHistoryScreen } from './AttendanceHistoryScreen';
import { NotificationsScreen } from './NotificationsScreen';
import { ReportsScreen } from './ReportsScreen';

type Props = { profile: UserProfile; onSignOut: () => void };

export function AdminDashboardScreen({ profile, onSignOut }: Props) {
  const [counts, setCounts] = useState({ users: 0, trainers: 0, learners: 0 });
  const [error, setError] = useState('');
  const [manageLearners, setManageLearners] = useState(false);
  const [manageTrainers, setManageTrainers] = useState(false);
  const [manageCentres, setManageCentres] = useState(false);
  const [attendanceHistory, setAttendanceHistory] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [reports, setReports] = useState(false);
  if (manageLearners) return <LearnerManagementScreen />;
  if (manageTrainers) return <TrainerManagementScreen />;
  if (manageCentres) return <LearningCentreManagementScreen />;
  if (attendanceHistory) return <AttendanceHistoryScreen />;
  if (notifications) return <NotificationsScreen />;
  if (reports) return <ReportsScreen />;

  useEffect(() => {
    let active = true;

    async function load() {
      const { data, error: queryError } = await supabase
        .from('profiles')
        .select('role');
      if (!active) return;
      if (queryError) {
        setError('Unable to load live user data.');
        return;
      }
      const roles = data ?? [];
      setCounts({
        users: roles.length,
        trainers: roles.filter((row) => row.role === 'trainer').length,
        learners: roles.filter((row) => row.role === 'learner').length,
      });
    }

    load();
    const channel = supabase
      .channel('admin-profile-summary')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, load)
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Administrator dashboard" subtitle={`Welcome back, ${profile.full_name}.`} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AppCard title="Live user overview">
        <Text style={styles.metric}>Total users: {counts.users}</Text>
        <Text style={styles.metric}>Trainers: {counts.trainers}</Text>
        <Text style={styles.metric}>Learners: {counts.learners}</Text>
      </AppCard>
      <AppButton label="Manage learners" onPress={() => setManageLearners(true)} />
      <AppButton label="Manage trainers" onPress={() => setManageTrainers(true)} />
      <AppButton label="Manage learning centres" onPress={() => setManageCentres(true)} />
      <AppButton label="Attendance history" onPress={() => setAttendanceHistory(true)} />
      <AppButton label="Notifications" onPress={() => setNotifications(true)} />
      <AppButton label="Reports and analysis" onPress={() => setReports(true)} />
      <AppButton label="Sign out" variant="secondary" onPress={onSignOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  metric: { ...typography.body, color: palette.text },
  error: { ...typography.body, color: palette.error },
});
