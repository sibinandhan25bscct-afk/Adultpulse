import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppInput } from '../components/AppInput';
import { ScreenHeader } from '../components/ScreenHeader';
import { supabase } from '../services/supabase';
import { palette, spacing, typography } from '../theme/tokens';
import type { AdultPulseRole } from '../types/profile';

type AuthScreenProps = {
  mode: 'login' | 'register';
  onSwitchMode: () => void;
};

export function AuthScreen({ mode, onSwitchMode }: AuthScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<Exclude<AdultPulseRole, 'admin'>>('learner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);

  function validate() {
    if (mode === 'register' && fullName.trim().length < 2) {
      return 'Enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Enter a valid email address.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters.';
    }
    if (mode === 'register' && password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  }

  async function submit() {
    setLoading(true);
    setError('');
    setMessage('');
    setValidationError('');

    const inputError = validate();
    if (inputError) {
      setValidationError(inputError);
      setLoading(false);
      return;
    }

    let result;
    try {
      result =
        mode === 'login'
          ? await supabase.auth.signInWithPassword({
              email: email.trim(),
              password,
            })
          : await supabase.auth.signUp({
              email: email.trim(),
              password,
              options: {
                data: {
                  full_name: fullName.trim(),
                  role,
                },
              },
            });
    } catch {
      setLoading(false);
      setError('Unable to connect to authentication. Check your connection and try again.');
      return;
    }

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
      {mode === 'register' ? (
        <>
          <AppInput
            nativeID="full-name"
            label="Full name"
            value={fullName}
            onChangeText={setFullName}
            autoComplete="name"
            placeholder="Enter your full name"
          />
          <Text style={styles.fieldLabel}>Account role</Text>
          <View style={styles.roleRow}>
            {(['learner', 'trainer'] as const).map((option) => (
              <AppButton
                key={option}
                label={option === 'learner' ? 'Learner' : 'Trainer'}
                variant={role === option ? 'primary' : 'secondary'}
                onPress={() => setRole(option)}
              />
            ))}
          </View>
          <Text style={styles.hint}>
            Administrator access is assigned securely by an existing administrator.
          </Text>
        </>
      ) : null}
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
        secureTextEntry={!passwordVisible}
        placeholder="Enter your password"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
        onPress={() => setPasswordVisible((visible) => !visible)}
        style={styles.visibilityButton}
      >
        <Text style={styles.visibilityText}>
          {passwordVisible ? 'Hide password' : 'Show password'}
        </Text>
      </Pressable>
      {mode === 'register' ? (
        <AppInput
          nativeID="confirm-password"
          label="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          autoCapitalize="none"
          secureTextEntry
          placeholder="Re-enter your password"
        />
      ) : null}
      {validationError ? <Text style={styles.error}>{validationError}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <AppButton
        label={mode === 'login' ? 'Sign in' : 'Register'}
        loading={loading}
        disabled={
          !email.trim() ||
          !password ||
          (mode === 'register' && (!fullName.trim() || !confirmPassword))
        }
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
  fieldLabel: {
    ...typography.label,
    color: palette.text,
  },
  roleRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  hint: {
    ...typography.caption,
    color: palette.textMuted,
  },
  visibilityButton: {
    alignSelf: 'flex-end',
  },
  visibilityText: {
    ...typography.label,
    color: palette.primary,
  },
});
