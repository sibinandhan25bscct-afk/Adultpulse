import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { listAttendanceForSession, saveAttendance, subscribeToAttendance } from '../services/attendance';
import { listLearners } from '../services/learners';
import { palette, spacing, typography } from '../theme/tokens';
import type { AttendanceStatus } from '../types/attendance';
import type { Learner } from '../types/learner';

export function AttendanceScreen() {
  const [learners, setLearners] = useState<Learner[]>([]);
  const [sessionName, setSessionName] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<Record<string, AttendanceStatus>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [realtimeState, setRealtimeState] = useState('Connecting...');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    listLearners()
      .then(setLearners)
      .catch(() => setError('Unable to load learners.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: () => void = () => {};

    function syncSession() {
      if (!sessionName.trim()) return;
      listAttendanceForSession(sessionName.trim(), sessionDate)
        .then((records) => {
          if (!active) return;
          setStatus((current) => {
            const next = { ...current };
            records.forEach((record) => {
              next[record.learner_id] = record.status;
            });
            return next;
          });
        })
        .catch(() => setError('Unable to synchronize attendance.'));
    }

    unsubscribe = subscribeToAttendance(syncSession, (channelStatus) => {
      if (!active) return;
      if (channelStatus === 'SUBSCRIBED') {
        setRealtimeState('Live synchronization active');
        setError('');
      } else if (channelStatus === 'CHANNEL_ERROR' || channelStatus === 'TIMED_OUT') {
        setRealtimeState('Live synchronization interrupted');
        setError('Connection interrupted. Retrying safely...');
        setRetryCount((count) => count + 1);
      } else {
        setRealtimeState('Live synchronization disconnected');
      }
    });

    syncSession();
    return () => {
      active = false;
      unsubscribe();
    };
  }, [sessionName, sessionDate, retryCount]);

  async function submit() {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const selected = learners.filter((learner) => status[learner.id]);
      if (!sessionName.trim()) throw new Error('Enter a session name.');
      if (!selected.length) throw new Error('Select present or absent for at least one learner.');

      for (const learner of selected) {
        await saveAttendance({
          learner_id: learner.id,
          session_name: sessionName.trim(),
          session_date: sessionDate,
          status: status[learner.id],
          notes,
        });
      }
      setMessage(`Attendance saved for ${selected.length} learner${selected.length === 1 ? '' : 's'}.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save attendance.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Attendance" subtitle="Mark learners present or absent for a session." />
      <Text style={styles.realtime}>{realtimeState}</Text>
      <AppCard title="Session details">
        <AppInput nativeID="session-name" label="Session name" value={sessionName} onChangeText={setSessionName} />
        <AppInput nativeID="session-date" label="Session date (YYYY-MM-DD)" value={sessionDate} onChangeText={setSessionDate} />
        <AppInput nativeID="attendance-notes" label="Notes" value={notes} onChangeText={setNotes} />
      </AppCard>
      {loading ? <LoadingState label="Loading learners..." /> : learners.map((learner) => (
        <AppCard key={learner.id} title={learner.full_name}>
          <View style={styles.actions}>
            {(['present', 'absent'] as const).map((option) => (
              <AppButton
                key={option}
                label={option}
                variant={status[learner.id] === option ? 'primary' : 'secondary'}
                onPress={() => setStatus((current) => ({ ...current, [learner.id]: option }))}
              />
            ))}
          </View>
        </AppCard>
      ))}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <AppButton label="Save attendance" loading={saving} disabled={loading} onPress={submit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.sm },
  error: { ...typography.body, color: palette.error },
  message: { ...typography.body, color: palette.success },
  realtime: { ...typography.caption, color: palette.primary },
});
