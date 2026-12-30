import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';

import { palette, spacing, typography } from '../theme/tokens';

export function SplashScreen() {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 850,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [pulse]);

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1.06],
  });

  return (
    <View accessibilityLabel="AdultPulse is loading" style={styles.container}>
      <Animated.View style={[styles.logoWrap, { transform: [{ scale }] }]}>
        <Image
          accessibilityIgnoresInvertColors
          source={require('../../assets/icon.png')}
          style={styles.logo}
        />
      </Animated.View>
      <Text style={styles.name}>AdultPulse</Text>
      <Text style={styles.tagline}>Your wellbeing, in one place</Text>
      <View style={styles.loaderTrack}>
        <Animated.View
          style={[
            styles.loaderFill,
            {
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.45, 1],
              }),
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: palette.primaryDark,
  },
  logoWrap: {
    width: 112,
    height: 112,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: palette.white,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  name: {
    ...typography.title,
    color: palette.white,
    marginTop: spacing.lg,
  },
  tagline: {
    ...typography.body,
    color: '#DDD6FE',
    marginTop: spacing.sm,
  },
  loaderTrack: {
    width: 160,
    height: 5,
    marginTop: spacing.xl,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#6D28D9',
  },
  loaderFill: {
    width: '70%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: palette.white,
  },
});
