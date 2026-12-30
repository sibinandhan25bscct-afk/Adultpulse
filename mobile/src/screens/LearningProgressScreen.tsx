import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppCard } from '../components/AppCard';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { getLearnerProgress } from '../services/progress';
import { palette, radius, spacing, typography } from '../theme/tokens';
import type { Assessment } from '../types/assessment';
import type { LearnerActivity } from '../types/activity';

function ScoreBar({ label, value }: { label: string; value: number }) {
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.scoreRow}>
      <View style={styles.scoreLabels}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.label}>{Math.round(safeValue)}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${safeValue}%` }]} />
      </View>
    </View>
  );
}

export function LearningProgressScreen() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [activities, setActivities] = useState<LearnerActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getLearnerProgress()
      .then((progress) => {
        setAssessments(progress?.assessments ?? []);
        setActivities(progress?.activities ?? []);
      })
      .catch(() => setError('Unable to load authorized progress data.'))
      .finally(() => setLoading(false));
  }, []);

  const latest = assessments[0];
  const completed = activities.filter((activity) => activity.completed).length;
  const activityRate = activities.length
    ? Math.round((completed / activities.length) * 100)
    : 0;
  const average = latest
    ? Math.round(
        (latest.reading_score + latest.writing_score + latest.basic_skills_score) / 3,
      )
    : 0;
  const previous = assessments[1];
  const change = previous ? average - Math.round(
    (previous.reading_score + previous.writing_score + previous.basic_skills_score) / 3,
  ) : null;

  const recentActivities = useMemo(() => activities.slice(0, 5), [activities]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="My learning progress" subtitle="Progress from your assessments and activities." />
      {loading ? <LoadingState label="Loading progress..." /> : (
        <>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <AppCard title="Latest assessment">
            {latest ? (
              <>
                <Text style={styles.detail}>Assessment date: {latest.assessment_date}</Text>
                <ScoreBar label="Reading" value={latest.reading_score} />
                <ScoreBar label="Writing" value={latest.writing_score} />
                <ScoreBar label="Basic skills" value={latest.basic_skills_score} />
                <Text style={styles.summary}>
                  Overall average: {average}% {change !== null ? `(${change >= 0 ? '+' : ''}${change} from previous)` : ''}
                </Text>
              </>
            ) : (
              <Text style={styles.detail}>No assessment results are available yet.</Text>
            )}
          </AppCard>
          <AppCard title="Activity progress">
            <Text style={styles.metric}>{completed} of {activities.length} activities completed</Text>
            <ScoreBar label="Completion" value={activityRate} />
            {recentActivities.map((activity) => (
              <Text key={activity.id} style={styles.detail}>
                {activity.activity_date}: {activity.activity_name} — {activity.completed ? 'Completed' : 'In progress'}
              </Text>
            ))}
          </AppCard>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  scoreRow: { gap: spacing.sm },
  scoreLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { ...typography.label, color: palette.text },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: palette.primary,
  },
  summary: { ...typography.subtitle, color: palette.primary },
  metric: { ...typography.heading, color: palette.text },
  detail: { ...typography.body, color: palette.textMuted },
  error: { ...typography.body, color: palette.error },
});
