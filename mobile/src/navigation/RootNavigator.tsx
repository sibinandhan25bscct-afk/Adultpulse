import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen } from '../screens/HomeScreen';
import { palette } from '../theme/tokens';

export type RootStackParamList = {
  Home: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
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
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'AdultPulse' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
