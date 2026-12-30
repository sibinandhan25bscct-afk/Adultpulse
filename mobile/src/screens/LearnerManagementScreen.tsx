import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { createLearner, listLearners, updateLearner } from '../services/learners';
import { palette, spacing, typography } from '../theme/tokens';
import type { Learner, LearnerStatus } from '../types/learner';

export function LearnerManagementScreen() {
  const [learners, setLearners] = useState<Learner[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LearnerStatus>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<LearnerStatus>('active');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setLearners(await listLearners());
    } catch {
      setError('Unable to load learners. Check your permissions.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function edit(learner: Learner) {
    setEditingId(learner.id);
    setFullName(learner.full_name);
    setEmail(learner.email);
    setPhone(learner.phone ?? '');
    setStatus(learner.status);
  }

  function reset() {
    setEditingId(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setStatus('active');
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      const input = { full_name: fullName.trim(), email: email.trim(), phone: phone.trim(), status };
      if (editingId) await updateLearner(editingId, input);
      else await createLearner(input);
      reset();
      await load();
    } catch {
      setError('Unable to save the learner. Check the details and permissions.');
    } finally {
      setSaving(false);
    }
  }

  const visible = learners.filter((learner) => {
    const matchesQuery = `${learner.full_name} ${learner.email} ${learner.phone ?? ''}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return matchesQuery && (statusFilter === 'all' || learner.status === statusFilter);
  });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Learner management" subtitle="Add, review, and update learner profiles." />
      <AppCard title={editingId ? 'Edit learner' : 'Add learner'}>
        <AppInput nativeID="learner-name" label="Full name" value={fullName} onChangeText={setFullName} />
        <AppInput nativeID="learner-email" label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <AppInput nativeID="learner-phone" label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <View style={styles.filters}>
          {(['active', 'inactive'] as const).map((option) => (
            <AppButton key={option} label={option} variant={status === option ? 'primary' : 'secondary'} onPress={() => setStatus(option)} />
          ))}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppButton label={editingId ? 'Save changes' : 'Add learner'} loading={saving} disabled={!fullName.trim() || !email.trim()} onPress={save} />
        {editingId ? <AppButton label="Cancel edit" variant="secondary" onPress={reset} /> : null}
      </AppCard>

      <AppInput nativeID="learner-search" label="Search learners" value={query} onChangeText={setQuery} placeholder="Name, email, or phone" />
      <View style={styles.filters}>
        {(['all', 'active', 'inactive'] as const).map((option) => (
          <AppButton key={option} label={option} variant={statusFilter === option ? 'primary' : 'secondary'} onPress={() => setStatusFilter(option)} />
        ))}
      </View>
      {loading ? <LoadingState label="Loading learners..." /> : visible.map((learner) => (
        <AppCard key={learner.id} title={learner.full_name}>
          <Text style={styles.detail}>{learner.email}</Text>
          {learner.phone ? <Text style={styles.detail}>{learner.phone}</Text> : null}
          <Text style={styles.detail}>Status: {learner.status}</Text>
          <AppButton label="Edit" variant="secondary" onPress={() => edit(learner)} />
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  filters: { flexDirection: 'row', gap: spacing.sm },
  detail: { ...typography.body, color: palette.textMuted },
  error: { ...typography.body, color: palette.error },
});
