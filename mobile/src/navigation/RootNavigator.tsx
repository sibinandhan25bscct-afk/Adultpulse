import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { isSupabaseConfigured } from '../config/env';
import { getCurrentProfile } from '../services/profile';
import { AuthScreen } from '../screens/AuthScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { supabase } from '../services/supabase';
import { palette } from '../theme/tokens';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Dashboard: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const ONBOARDING_KEY = '@adultpulse/onboarding_completed';

export function RootNavigator() {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [flow, setFlow] = useState<'welcome' | 'onboarding' | 'auth'>('auth');
  const [profileReady, setProfileReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      if (!isSupabaseConfigured) {
        if (active) {
          setIsAuthenticated(false);
          const completed = await AsyncStorage.getItem(ONBOARDING_KEY);
          setFlow(completed === 'true' ? 'auth' : 'welcome');
          setIsReady(true);
        }
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (active) {
        setIsAuthenticated(!error && Boolean(data.session));
        if (data.session) {
          await getCurrentProfile();
        }
        setProfileReady(true);
        if (!data.session) {
          const completed = await AsyncStorage.getItem(ONBOARDING_KEY);
          setFlow(completed === 'true' ? 'auth' : 'welcome');
        }
        setIsReady(true);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setIsAuthenticated(Boolean(session));
        setProfileReady(Boolean(session));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!isReady || (isAuthenticated && !profileReady)) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerTintColor: palette.primary,
          headerStyle: { backgroundColor: palette.surface },
          headerTitleStyle: { fontWeight: '700', color: palette.text },
          contentStyle: { backgroundColor: palette.background },
        }}
      >
        {isAuthenticated ? (
          <Stack.Screen
            name="Dashboard"
            options={{ title: 'AdultPulse', headerBackVisible: false }}
          >
            {() => (
              <DashboardScreen
                onSignOut={async () => {
                  await supabase.auth.signOut();
                  setIsAuthenticated(false);
                }}
              />
            )}
          </Stack.Screen>
        ) : (
          flow === 'welcome' ? (
            <Stack.Screen name="Onboarding" options={{ title: 'Welcome' }}>
              {() => <WelcomeScreen onContinue={() => setFlow('onboarding')} />}
            </Stack.Screen>
          ) : flow === 'onboarding' ? (
            <Stack.Screen name="Onboarding" options={{ title: 'Onboarding' }}>
              {() => (
                <OnboardingScreen
                  onComplete={async () => {
                    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
                    setFlow('auth');
                  }}
                />
              )}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="Auth" options={{ title: authMode === 'login' ? 'Sign in' : 'Register' }}>
              {() => (
                <AuthScreen
                  mode={authMode}
                  onSwitchMode={() =>
                    setAuthMode((current) => (current === 'login' ? 'register' : 'login'))
                  }
                />
              )}
            </Stack.Screen>
          )
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
