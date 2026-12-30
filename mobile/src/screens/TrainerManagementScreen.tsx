import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { createTrainer, deactivateTrainer, listTrainers, updateTrainer } from '../services/trainers';
import { palette, spacing, typography } from '../theme/tokens';
import type { TrainerAssignment, TrainerStatus } from '../types/trainer';

export function TrainerManagementScreen() {
  const [trainers, setTrainers] = useState<TrainerAssignment[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [centre, setCentre] = useState('');
  const [responsibility, setResponsibility] = useState('');
  const [learnerIds, setLearnerIds] = useState('');
  const [status, setStatus] = useState<TrainerStatus>('active');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setTrainers(await listTrainers());
    } catch {
      setError('Unable to load trainers.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function reset() {
    setEditingId(null);
    setFullName('');
    setEmail('');
    setCentre('');
    setResponsibility('');
    setLearnerIds('');
    setStatus('active');
  }

  function edit(trainer: TrainerAssignment) {
    setEditingId(trainer.id);
    setFullName(trainer.full_name);
    setEmail(trainer.email);
    setCentre(trainer.centre);
    setResponsibility(trainer.responsibility);
    setLearnerIds(trainer.learner_ids.join(', '));
    setStatus(trainer.status);
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      const input = {
        full_name: fullName.trim(),
        email: email.trim(),
        centre: centre.trim(),
        responsibility: responsibility.trim(),
        status,
        learner_ids: learnerIds.split(',').map((value) => value.trim()).filter(Boolean),
      };
      if (editingId) await updateTrainer(editingId, input);
      else await createTrainer(input);
      reset();
      await load();
    } catch {
      setError('Unable to save trainer assignment.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Trainer management" subtitle="Admin-only trainer accounts and assignments." />
      <AppCard title={editingId ? 'Edit trainer' : 'Add trainer'}>
        <AppInput nativeID="trainer-name" label="Full name" value={fullName} onChangeText={setFullName} />
        <AppInput nativeID="trainer-email" label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <AppInput nativeID="trainer-centre" label="Centre assignment" value={centre} onChangeText={setCentre} />
        <AppInput nativeID="trainer-responsibility" label="Learner responsibilities" value={responsibility} onChangeText={setResponsibility} />
        <AppInput nativeID="trainer-learners" label="Learner IDs (comma-separated)" value={learnerIds} onChangeText={setLearnerIds} />
        <View style={styles.actions}>
          {(['active', 'inactive'] as const).map((option) => (
            <AppButton key={option} label={option} variant={status === option ? 'primary' : 'secondary'} onPress={() => setStatus(option)} />
          ))}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppButton label={editingId ? 'Save changes' : 'Add trainer'} loading={saving} disabled={!fullName.trim() || !email.trim() || !centre.trim()} onPress={save} />
        {editingId ? <AppButton label="Cancel edit" variant="secondary" onPress={reset} /> : null}
      </AppCard>
      {loading ? <LoadingState label="Loading trainers..." /> : trainers.map((trainer) => (
        <AppCard key={trainer.id} title={trainer.full_name}>
          <Text style={styles.detail}>{trainer.email}</Text>
          <Text style={styles.detail}>Centre: {trainer.centre}</Text>
          <Text style={styles.detail}>Responsibilities: {trainer.responsibility}</Text>
          <Text style={styles.detail}>Status: {trainer.status}</Text>
          <Text style={styles.detail}>Learners: {trainer.learner_ids.length}</Text>
          <AppButton label="Edit" variant="secondary" onPress={() => edit(trainer)} />
          {trainer.status === 'active' ? (
            <AppButton label="Deactivate" variant="secondary" onPress={async () => {
              await deactivateTrainer(trainer.id);
              await load();
            }} />
          ) : null}
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.sm },
  detail: { ...typography.body, color: palette.textMuted },
  error: { ...typography.body, color: palette.error },
});
