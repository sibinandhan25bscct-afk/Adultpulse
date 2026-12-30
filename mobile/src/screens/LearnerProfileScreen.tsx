import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { getOwnLearnerProfile, updateOwnLearnerProfile } from '../services/learnerProfile';
import { palette, radius, spacing, typography } from '../theme/tokens';
import type { Learner } from '../types/learner';
import type { AttendanceRecord } from '../types/attendance';

export function LearnerProfileScreen() {
  const [learner, setLearner] = useState<Learner | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const profile = await getOwnLearnerProfile();
      setLearner(profile?.learner ?? null);
      setAttendance(profile?.attendance ?? []);
      setFullName(profile?.learner.full_name ?? '');
      setPhone(profile?.learner.phone ?? '');
    } catch {
      setError('Unable to load your learner profile.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const attendanceSummary = useMemo(() => {
    const present = attendance.filter((record) => record.status === 'present').length;
    const percentage = attendance.length
      ? Math.round((present / attendance.length) * 100)
      : 0;
    return { present, absent: attendance.length - present, percentage };
  }, [attendance]);

  async function save() {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const updated = await updateOwnLearnerProfile({
        full_name: fullName.trim(),
        phone: phone.trim() || null,
      });
      setLearner(updated);
      setMessage('Profile updated securely.');
    } catch {
      setError('Unable to update your profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="My profile" subtitle="Personal details, attendance, and progress." />
      {loading ? <LoadingState label="Loading profile..." /> : (
        <>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}
          {learner ? (
            <>
              <AppCard title="Personal details">
                <AppInput nativeID="profile-name" label="Full name" value={fullName} onChangeText={setFullName} />
                <AppInput nativeID="profile-phone" label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                <Text style={styles.detail}>Email: {learner.email}</Text>
                <Text style={styles.detail}>Status: {learner.status}</Text>
                <AppButton label="Save profile" loading={saving} disabled={fullName.trim().length < 2} onPress={save} />
              </AppCard>
              <AppCard title="Attendance summary">
                <Text style={styles.metric}>Present: {attendanceSummary.present}</Text>
                <Text style={styles.metric}>Absent: {attendanceSummary.absent}</Text>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${attendanceSummary.percentage}%` }]} />
                </View>
                <Text style={styles.detail}>{attendanceSummary.percentage}% attendance</Text>
              </AppCard>
              <AppCard title="Recent attendance">
                {attendance.slice(0, 5).map((record) => (
                  <Text key={record.id} style={styles.detail}>
                    {record.session_date} • {record.session_name} • {record.status}
                  </Text>
                ))}
                {!attendance.length ? <Text style={styles.detail}>No attendance records yet.</Text> : null}
              </AppCard>
            </>
          ) : (
            <Text style={styles.detail}>No learner profile is linked to this account.</Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  detail: { ...typography.body, color: palette.textMuted },
  metric: { ...typography.subtitle, color: palette.text },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: palette.primary },
  error: { ...typography.body, color: palette.error },
  message: { ...typography.body, color: palette.success },
});
