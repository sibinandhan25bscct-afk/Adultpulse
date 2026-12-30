import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { listNotifications, markNotificationRead } from '../services/notifications';
import { palette, spacing, typography } from '../theme/tokens';
import type { AppNotification } from '../types/notification';

export function NotificationsScreen() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setNotifications(await listNotifications());
    } catch {
      setError('Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id: string) {
    try {
      await markNotificationRead(id);
      await load();
    } catch {
      setError('Unable to mark notification as read.');
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Notifications" subtitle="Attendance, activity, and learning reminders." />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <LoadingState label="Loading notifications..." /> : notifications.map((notification) => (
        <AppCard key={notification.id} title={notification.title}>
          <Text style={styles.detail}>{notification.message}</Text>
          <Text style={styles.meta}>
            {notification.type.replace('_', ' ')} • {notification.read_at ? 'Read' : 'Unread'}
          </Text>
          {!notification.read_at ? (
            <AppButton label="Mark as read" variant="secondary" onPress={() => markRead(notification.id)} />
          ) : null}
        </AppCard>
      ))}
      {!loading && notifications.length === 0 ? (
        <Text style={styles.detail}>You have no notifications.</Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  detail: { ...typography.body, color: palette.textMuted },
  meta: { ...typography.caption, color: palette.primary },
  error: { ...typography.body, color: palette.error },
});
