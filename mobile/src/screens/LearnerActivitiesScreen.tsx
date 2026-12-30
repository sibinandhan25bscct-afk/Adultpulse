import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { completeActivity, listAssignedActivities } from '../services/activities';
import { palette, spacing, typography } from '../theme/tokens';
import type { LearnerActivity } from '../types/activity';

export function LearnerActivitiesScreen() {
  const [activities, setActivities] = useState<LearnerActivity[]>([]);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      setActivities(await listAssignedActivities());
    } catch {
      setError('Unable to load assigned activities.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function complete(id: string) {
    const score = Number(scores[id]);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      setError('Enter a score from 0 to 100.');
      return;
    }
    setError('');
    try {
      await completeActivity(id, score);
      setMessage('Activity completion saved.');
      await load();
    } catch {
      setError('Unable to save activity completion.');
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="My activities" subtitle="Complete assigned reading, writing, vocabulary, and numeracy tasks." />
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <LoadingState label="Loading activities..." /> : activities.map((activity) => (
        <AppCard key={activity.id} title={activity.activity_name}>
          <Text style={styles.detail}>Type: {activity.activity_type}</Text>
          <Text style={styles.detail}>Date: {activity.activity_date}</Text>
          <Text style={styles.detail}>Minutes: {activity.minutes}</Text>
          {activity.completed ? (
            <Text style={styles.detail}>Completed score: {activity.score ?? 'Not recorded'}</Text>
          ) : (
            <View style={styles.actions}>
              <AppInput nativeID={`score-${activity.id}`} label="Completion score (0-100)" value={scores[activity.id] ?? ''} onChangeText={(value) => setScores((current) => ({ ...current, [activity.id]: value }))} keyboardType="numeric" />
              <AppButton label="Mark complete" onPress={() => complete(activity.id)} />
            </View>
          )}
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  actions: { gap: spacing.sm },
  detail: { ...typography.body, color: palette.textMuted },
  error: { ...typography.body, color: palette.error },
  message: { ...typography.body, color: palette.success },
});
