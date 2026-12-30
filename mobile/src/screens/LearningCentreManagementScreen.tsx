import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  createLearningCentre,
  listLearningCentres,
  updateLearningCentre,
} from '../services/learningCentres';
import { palette, spacing, typography } from '../theme/tokens';
import type { LearningCentre } from '../types/learningCentre';

export function LearningCentreManagementScreen() {
  const [centres, setCentres] = useState<LearningCentre[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [trainerIds, setTrainerIds] = useState('');
  const [learnerIds, setLearnerIds] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setCentres(await listLearningCentres());
    } catch {
      setError('Unable to load learning centres.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function reset() {
    setEditingId(null);
    setName('');
    setAddress('');
    setTrainerIds('');
    setLearnerIds('');
  }

  function edit(centre: LearningCentre) {
    setEditingId(centre.id);
    setName(centre.name);
    setAddress(centre.address);
    setTrainerIds(centre.trainer_ids.join(', '));
    setLearnerIds(centre.learner_ids.join(', '));
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      const input = {
        name: name.trim(),
        address: address.trim(),
        trainer_ids: trainerIds.split(',').map((value) => value.trim()).filter(Boolean),
        learner_ids: learnerIds.split(',').map((value) => value.trim()).filter(Boolean),
      };
      if (editingId) await updateLearningCentre(editingId, input);
      else await createLearningCentre(input);
      reset();
      await load();
    } catch {
      setError('Unable to save learning centre.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Learning centres" subtitle="Admin-only centre details and assignments." />
      <AppCard title={editingId ? 'Edit learning centre' : 'Create learning centre'}>
        <AppInput nativeID="centre-name" label="Centre name" value={name} onChangeText={setName} />
        <AppInput nativeID="centre-address" label="Address" value={address} onChangeText={setAddress} />
        <AppInput nativeID="centre-trainers" label="Trainer IDs (comma-separated)" value={trainerIds} onChangeText={setTrainerIds} />
        <AppInput nativeID="centre-learners" label="Learner IDs (comma-separated)" value={learnerIds} onChangeText={setLearnerIds} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppButton label={editingId ? 'Save changes' : 'Create centre'} loading={saving} disabled={!name.trim() || !address.trim()} onPress={save} />
        {editingId ? <AppButton label="Cancel edit" variant="secondary" onPress={reset} /> : null}
      </AppCard>
      {loading ? <LoadingState label="Loading learning centres..." /> : centres.map((centre) => (
        <AppCard key={centre.id} title={centre.name}>
          <Text style={styles.detail}>{centre.address}</Text>
          <Text style={styles.detail}>Trainers: {centre.trainer_ids.length}</Text>
          <Text style={styles.detail}>Learners: {centre.learner_ids.length}</Text>
          <AppButton label="Edit" variant="secondary" onPress={() => edit(centre)} />
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  detail: { ...typography.body, color: palette.textMuted },
  error: { ...typography.body, color: palette.error },
});
