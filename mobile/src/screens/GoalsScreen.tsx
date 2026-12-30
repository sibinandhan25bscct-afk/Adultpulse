import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  addMilestone,
  completeMilestone,
  createGoal,
  getCurrentLearnerId,
  listLearnerGoals,
  listLearners,
  updateGoalProgress,
} from '../services/goals';
import { palette, radius, spacing, typography } from '../theme/tokens';
import type { Goal, GoalStatus, Milestone } from '../types/goal';

type GoalsScreenProps = {
  trainerView?: boolean;
};

export function GoalsScreen({ trainerView = false }: GoalsScreenProps) {
  const [learners, setLearners] = useState<Array<{ id: string; full_name: string }>>([]);
  const [learnerId, setLearnerId] = useState('');
  const [goals, setGoals] = useState<Array<Goal & { milestones: Milestone[] }>>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [milestone, setMilestone] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadGoals(id: string) {
    setLoading(true);
    setError('');
    try {
      setGoals(await listLearnerGoals(id));
    } catch {
      setError('Unable to load goals.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (trainerView) {
      listLearners()
        .then(setLearners)
        .catch(() => setError('Unable to load learners.'));
    } else {
      getCurrentLearnerId()
        .then((id) => {
          if (id) {
            setLearnerId(id);
            loadGoals(id);
          } else {
            setLoading(false);
          }
        })
        .catch(() => {
          setError('Unable to load learner goals.');
          setLoading(false);
        });
    }
  }, [trainerView]);

  async function create() {
    if (!learnerId || !title.trim()) return;
    setError('');
    try {
      const goal = await createGoal({
        learner_id: learnerId,
        title: title.trim(),
        description: description.trim(),
        target_date: targetDate,
        status: 'not_started',
        progress: 0,
      });
      if (milestone.trim()) await addMilestone(goal.id, milestone.trim());
      setTitle('');
      setDescription('');
      setTargetDate('');
      setMilestone('');
      setMessage('Goal created successfully.');
      await loadGoals(learnerId);
    } catch {
      setError('Unable to create goal.');
    }
  }

  async function update(goal: Goal & { milestones: Milestone[] }, progress: number) {
    const status: GoalStatus = progress >= 100 ? 'completed' : progress > 0 ? 'in_progress' : 'not_started';
    try {
      await updateGoalProgress(goal.id, progress, status);
      setMessage(progress >= 100 ? 'Achievement unlocked!' : 'Goal progress saved.');
      await loadGoals(goal.learner_id);
    } catch {
      setError('Unable to update goal.');
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title={trainerView ? 'Learner goals' : 'My goals'} subtitle="Set goals, track milestones, and celebrate achievements." />
      {trainerView ? (
        <AppCard title="Select learner">
          {learners.map((learner) => (
            <AppButton
              key={learner.id}
              label={learner.full_name}
              variant={learnerId === learner.id ? 'primary' : 'secondary'}
              onPress={() => {
                setLearnerId(learner.id);
                loadGoals(learner.id);
              }}
            />
          ))}
        </AppCard>
      ) : null}
      {trainerView && learnerId ? (
        <AppCard title="Create goal">
          <AppInput nativeID="goal-title" label="Goal title" value={title} onChangeText={setTitle} />
          <AppInput nativeID="goal-description" label="Description" value={description} onChangeText={setDescription} />
          <AppInput nativeID="goal-date" label="Target date (YYYY-MM-DD)" value={targetDate} onChangeText={setTargetDate} />
          <AppInput nativeID="goal-milestone" label="Initial milestone" value={milestone} onChangeText={setMilestone} />
          <AppButton label="Create goal" onPress={create} />
        </AppCard>
      ) : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <LoadingState label="Loading goals..." /> : goals.map((goal) => (
        <AppCard key={goal.id} title={goal.title}>
          <Text style={styles.detail}>{goal.description}</Text>
          <Text style={styles.detail}>Target: {goal.target_date}</Text>
          <Text style={styles.metric}>{goal.progress}% complete</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.max(0, Math.min(100, goal.progress))}%` }]} />
          </View>
          {goal.milestones.map((item) => (
            <View key={item.id} style={styles.milestone}>
              <Text style={styles.detail}>{item.completed ? '✓' : '○'} {item.title}</Text>
              {!item.completed && !trainerView ? (
                <AppButton label="Complete milestone" variant="secondary" onPress={async () => {
                  await completeMilestone(item.id);
                  await loadGoals(goal.learner_id);
                }} />
              ) : null}
            </View>
          ))}
          {!trainerView ? (
            <View style={styles.actions}>
              {[25, 50, 75, 100].map((progress) => (
                <AppButton key={progress} label={`${progress}%`} variant="secondary" onPress={() => update(goal, progress)} />
              ))}
            </View>
          ) : null}
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  detail: { ...typography.body, color: palette.textMuted },
  metric: { ...typography.subtitle, color: palette.primary },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: palette.primary },
  milestone: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  error: { ...typography.body, color: palette.error },
  message: { ...typography.body, color: palette.success },
});
