import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { isSupabaseConfigured } from '../config/env';
import { supabase } from '../services/supabase';
import { palette, spacing, typography } from '../theme/tokens';

type ConnectionState = 'checking' | 'connected' | 'unconfigured' | 'error';

export function HomeScreen() {
  const [connectionState, setConnectionState] = useState<ConnectionState>(
    isSupabaseConfigured ? 'checking' : 'unconfigured',
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    supabase.auth
      .getSession()
      .then(({ error }) => {
        setConnectionState(error ? 'error' : 'connected');
      })
      .catch(() => setConnectionState('error'));
  }, []);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <ScreenHeader
        title="AdultPulse"
        subtitle="A consistent, accessible foundation for the mobile experience."
      />

      <AppCard title="System status">
        {connectionState === 'checking' && (
          <LoadingState label="Checking Supabase..." />
        )}
        {connectionState === 'connected' && (
          <Text style={styles.success}>Supabase connected</Text>
        )}
        {connectionState === 'unconfigured' && (
          <Text style={styles.status}>
            Supabase is not configured. Add mobile/.env from .env.example.
          </Text>
        )}
        {connectionState === 'error' && (
          <Text style={styles.error}>Unable to reach Supabase</Text>
        )}
      </AppCard>

      <AppCard title="Interface components">
        <AppInput
          nativeID="example-input"
          label="Example input"
          placeholder="Enter text"
          hint="Reusable input with labels, hints, and accessible focus states."
        />
        <View style={styles.actions}>
          <AppButton label="Primary action" onPress={() => undefined} />
          <AppButton
            label="Secondary action"
            variant="secondary"
            onPress={() => undefined}
          />
        </View>
      </AppCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  actions: {
    gap: spacing.md,
  },
  status: {
    ...typography.body,
    color: palette.textMuted,
  },
  success: {
    ...typography.body,
    color: palette.success,
  },
  error: {
    ...typography.body,
    color: palette.error,
  },
});
