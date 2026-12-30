import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppInput } from '../components/AppInput';
import { ScreenHeader } from '../components/ScreenHeader';
import { supabase } from '../services/supabase';
import { palette, spacing, typography } from '../theme/tokens';

type AuthScreenProps = {
  mode: 'login' | 'register';
  onSwitchMode: () => void;
};

export function AuthScreen({ mode, onSwitchMode }: AuthScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function submit() {
    setLoading(true);
    setError('');
    setMessage('');

    const result =
      mode === 'login'
        ? await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })
        : await supabase.auth.signUp({
            email: email.trim(),
            password,
          });

    setLoading(false);
    if (result.error) {
      setError(result.error.message);
    } else if (mode === 'register') {
      setMessage('Registration submitted. Check your email to confirm your account.');
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <ScreenHeader
        title={mode === 'login' ? 'Welcome back' : 'Create your account'}
        subtitle={
          mode === 'login'
            ? 'Sign in to continue to AdultPulse.'
            : 'Register to begin using AdultPulse.'
        }
      />
      <AppInput
        nativeID="email"
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="you@example.com"
      />
      <AppInput
        nativeID="password"
        label="Password"
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        autoComplete="password"
        secureTextEntry
        placeholder="Enter your password"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <AppButton
        label={mode === 'login' ? 'Sign in' : 'Register'}
        loading={loading}
        disabled={!email.trim() || !password}
        onPress={submit}
      />
      <AppButton
        label={mode === 'login' ? 'Create an account' : 'Already have an account? Sign in'}
        variant="secondary"
        onPress={onSwitchMode}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  error: {
    ...typography.body,
    color: palette.error,
  },
  message: {
    ...typography.body,
    color: palette.success,
  },
});
