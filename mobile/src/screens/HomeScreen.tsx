import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { isSupabaseConfigured } from '../config/env';
import { supabase } from '../services/supabase';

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
    <View style={styles.container}>
      <Text style={styles.title}>AdultPulse</Text>
      <Text style={styles.subtitle}>React Native + Expo + TypeScript</Text>

      {connectionState === 'checking' && <ActivityIndicator />}
      {connectionState === 'connected' && (
        <Text style={styles.status}>Supabase connected</Text>
      )}
      {connectionState === 'unconfigured' && (
        <Text style={styles.status}>
          Supabase is not configured. Add mobile/.env from .env.example.
        </Text>
      )}
      {connectionState === 'error' && (
        <Text style={styles.status}>Unable to reach Supabase</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#6D28D9',
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 24,
    fontSize: 16,
    color: '#4B5563',
  },
  status: {
    marginTop: 8,
    textAlign: 'center',
    color: '#374151',
  },
});
