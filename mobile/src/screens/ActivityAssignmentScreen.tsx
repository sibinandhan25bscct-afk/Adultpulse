import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { assignActivity, listLearners } from '../services/activities';
import { palette, spacing, typography } from '../theme/tokens';
import type { LearnerActivity } from '../types/activity';

export function ActivityAssignmentScreen() {
  const [learners, setLearners] = useState<Array<{ id: string; full_name: string }>>([]);
  const [learnerId, setLearnerId] = useState('');
  const [activityName, setActivityName] = useState('');
  const [activityType, setActivityType] = useState<LearnerActivity['activity_type']>('reading');
  const [activityDate, setActivityDate] = useState(new Date().toISOString().slice(0, 10));
  const [minutes, setMinutes] = useState('20');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    listLearners()
      .then(setLearners)
      .catch(() => setError('Unable to load learners.'))
      .finally(() => setLoading(false));
  }, []);

  async function submit() {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await assignActivity({
        learner_id: learnerId,
        activity_name: activityName.trim(),
        activity_type: activityType,
        activity_date: activityDate,
        minutes: Number(minutes),
      });
      setMessage('Activity assigned successfully.');
      setActivityName('');
    } catch {
      setError('Unable to assign activity.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Assign learning activity" subtitle="Assign reading, writing, vocabulary, or numeracy tasks." />
      {loading ? <LoadingState label="Loading learners..." /> : (
        <AppCard title="Learner">
          {learners.map((learner) => (
            <AppButton key={learner.id} label={learner.full_name} variant={learnerId === learner.id ? 'primary' : 'secondary'} onPress={() => setLearnerId(learner.id)} />
          ))}
        </AppCard>
      )}
      <AppCard title="Activity details">
        <AppInput nativeID="activity-name" label="Activity name" value={activityName} onChangeText={setActivityName} />
        <AppInput nativeID="activity-date" label="Assignment date (YYYY-MM-DD)" value={activityDate} onChangeText={setActivityDate} />
        <AppInput nativeID="activity-minutes" label="Estimated minutes" value={minutes} onChangeText={setMinutes} keyboardType="numeric" />
        <View style={styles.types}>
          {(['reading', 'writing', 'vocabulary', 'numeracy'] as const).map((type) => (
            <AppButton key={type} label={type} variant={activityType === type ? 'primary' : 'secondary'} onPress={() => setActivityType(type)} />
          ))}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <AppButton label="Assign activity" loading={saving} disabled={!learnerId || !activityName.trim()} onPress={submit} />
      </AppCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  error: { ...typography.body, color: palette.error },
  message: { ...typography.body, color: palette.success },
});
