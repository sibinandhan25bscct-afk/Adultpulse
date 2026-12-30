import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { listLearnerAssessments, saveAssessment } from '../services/assessments';
import { listLearners } from '../services/learners';
import { palette, spacing, typography } from '../theme/tokens';
import type { Assessment } from '../types/assessment';
import type { Learner } from '../types/learner';

export function LiteracyAssessmentScreen() {
  const [learners, setLearners] = useState<Learner[]>([]);
  const [learnerId, setLearnerId] = useState('');
  const [assessmentDate, setAssessmentDate] = useState(new Date().toISOString().slice(0, 10));
  const [reading, setReading] = useState('');
  const [writing, setWriting] = useState('');
  const [basicSkills, setBasicSkills] = useState('');
  const [notes, setNotes] = useState('');
  const [history, setHistory] = useState<Assessment[]>([]);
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

  async function selectLearner(id: string) {
    setLearnerId(id);
    setError('');
    try {
      setHistory(await listLearnerAssessments(id));
    } catch {
      setError('Unable to load previous assessments.');
    }
  }

  async function submit() {
    const scores = [reading, writing, basicSkills].map(Number);
    setSaving(true);
    setMessage('');
    setError('');

    if (!learnerId || scores.some((score) => !Number.isFinite(score) || score < 0 || score > 100)) {
      setError('Select a learner and enter scores from 0 to 100.');
      setSaving(false);
      return;
    }

    try {
      await saveAssessment({
        learner_id: learnerId,
        assessment_date: assessmentDate,
        reading_score: scores[0],
        writing_score: scores[1],
        basic_skills_score: scores[2],
        notes,
      });
      setMessage('Assessment saved successfully.');
      setReading('');
      setWriting('');
      setBasicSkills('');
      setNotes('');
      setHistory(await listLearnerAssessments(learnerId));
    } catch {
      setError('Unable to save assessment.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Literacy assessment" subtitle="Record reading, writing, and basic-skills results." />
      {loading ? <LoadingState label="Loading learners..." /> : (
        <AppCard title="Select learner">
          {learners.map((learner) => (
            <AppButton
              key={learner.id}
              label={learner.full_name}
              variant={learnerId === learner.id ? 'primary' : 'secondary'}
              onPress={() => selectLearner(learner.id)}
            />
          ))}
        </AppCard>
      )}
      <AppCard title="Assessment">
        <AppInput nativeID="assessment-date" label="Assessment date (YYYY-MM-DD)" value={assessmentDate} onChangeText={setAssessmentDate} />
        <AppInput nativeID="reading-score" label="Reading score (0-100)" value={reading} onChangeText={setReading} keyboardType="numeric" />
        <AppInput nativeID="writing-score" label="Writing score (0-100)" value={writing} onChangeText={setWriting} keyboardType="numeric" />
        <AppInput nativeID="basic-skills-score" label="Basic skills score (0-100)" value={basicSkills} onChangeText={setBasicSkills} keyboardType="numeric" />
        <AppInput nativeID="assessment-notes" label="Notes" value={notes} onChangeText={setNotes} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <AppButton label="Save assessment" loading={saving} onPress={submit} />
      </AppCard>
      {history.length ? (
        <AppCard title="Previous assessments">
          {history.map((assessment) => (
            <View key={assessment.id} style={styles.historyItem}>
              <Text style={styles.detail}>Date: {assessment.assessment_date}</Text>
              <Text style={styles.detail}>Reading: {assessment.reading_score}</Text>
              <Text style={styles.detail}>Writing: {assessment.writing_score}</Text>
              <Text style={styles.detail}>Basic skills: {assessment.basic_skills_score}</Text>
            </View>
          ))}
        </AppCard>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  historyItem: { gap: spacing.sm },
  detail: { ...typography.body, color: palette.textMuted },
  error: { ...typography.body, color: palette.error },
  message: { ...typography.body, color: palette.success },
});
