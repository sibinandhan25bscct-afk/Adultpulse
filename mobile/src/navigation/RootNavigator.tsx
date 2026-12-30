import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { isSupabaseConfigured } from '../config/env';
import { DashboardScreen } from '../screens/DashboardScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { supabase } from '../services/supabase';
import { palette } from '../theme/tokens';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Dashboard: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      if (!isSupabaseConfigured) {
        if (active) {
          setIsAuthenticated(false);
          setIsReady(true);
        }
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (active) {
        setIsAuthenticated(!error && Boolean(data.session));
        setIsReady(true);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setIsAuthenticated(Boolean(session));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!isReady) {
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
          <Stack.Screen
            name="Onboarding"
            options={{ title: 'Welcome', headerBackVisible: false }}
          >
            {() => <OnboardingScreen onContinue={() => undefined} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
