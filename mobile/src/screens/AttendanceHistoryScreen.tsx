import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { listAttendanceHistory } from '../services/attendanceHistory';
import { palette, spacing, typography } from '../theme/tokens';
import type { AttendanceHistoryRow } from '../types/attendanceHistory';

export function AttendanceHistoryScreen() {
  const [records, setRecords] = useState<AttendanceHistoryRow[]>([]);
  const [date, setDate] = useState('');
  const [learner, setLearner] = useState('');
  const [centre, setCentre] = useState('');
  const [trainer, setTrainer] = useState('');
  const [status, setStatus] = useState<'present' | 'absent' | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setRecords(await listAttendanceHistory({ date, learner, centre, trainer, status }));
    } catch {
      setError('Unable to load authorized attendance history.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const totals = useMemo(() => {
    const present = records.filter((record) => record.status === 'present').length;
    const absent = records.length - present;
    const percentage = records.length ? Math.round((present / records.length) * 100) : 0;
    return { present, absent, percentage };
  }, [records]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Attendance history" subtitle="Review authorized attendance records." />
      <AppCard title="Filters">
        <AppInput nativeID="history-date" label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
        <AppInput nativeID="history-learner" label="Learner" value={learner} onChangeText={setLearner} />
        <AppInput nativeID="history-centre" label="Centre" value={centre} onChangeText={setCentre} />
        <AppInput nativeID="history-trainer" label="Trainer" value={trainer} onChangeText={setTrainer} />
        <View style={styles.filters}>
          {(['present', 'absent'] as const).map((option) => (
            <AppButton key={option} label={option} variant={status === option ? 'primary' : 'secondary'} onPress={() => setStatus(status === option ? undefined : option)} />
          ))}
        </View>
        <AppButton label="Apply filters" onPress={load} />
      </AppCard>
      <AppCard title="Summary">
        <Text style={styles.metric}>Total records: {records.length}</Text>
        <Text style={styles.metric}>Present: {totals.present}</Text>
        <Text style={styles.metric}>Absent: {totals.absent}</Text>
        <Text style={styles.metric}>Present percentage: {totals.percentage}%</Text>
      </AppCard>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <LoadingState label="Loading attendance history..." /> : records.map((record) => (
        <AppCard key={record.id} title={record.learner_name}>
          <Text style={styles.detail}>Date: {record.session_date}</Text>
          <Text style={styles.detail}>Session: {record.session_name}</Text>
          <Text style={styles.detail}>Centre: {record.centre_name ?? 'Unassigned'}</Text>
          <Text style={styles.detail}>Trainer: {record.trainer_name}</Text>
          <Text style={[styles.detail, record.status === 'present' ? styles.present : styles.absent]}>
            Status: {record.status}
          </Text>
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  filters: { flexDirection: 'row', gap: spacing.sm },
  metric: { ...typography.body, color: palette.text },
  detail: { ...typography.body, color: palette.textMuted },
  present: { color: palette.success },
  absent: { color: palette.error },
  error: { ...typography.body, color: palette.error },
});
