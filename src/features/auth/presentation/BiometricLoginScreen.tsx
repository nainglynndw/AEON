import React, { memo, useCallback, useEffect } from 'react';
import { View, StyleSheet, Pressable, Vibration, Alert } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { BaseScreen } from '../../../core/components/BaseScreen';
import { Typography } from '../../../core/components/Typography';
import { COLORS, SPACING } from '../../../core/theme/theme';
import { useAppStore } from '../../transactions/presentation/store/transactionStore';
import { SecureStorageError, explainSecureStorageError } from '../../../core/security';

interface FingerprintIconProps {
  color: string;
}

const FingerprintIcon: React.FC<FingerprintIconProps> = memo(({ color }) => (
  <Svg width="48" height="48" viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 1a9 9 0 00-9 9c0 1.37.28 2.67.79 3.86M19.21 13.86A9 9 0 0021 10a9 9 0 00-3.32-6.91"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <Path
      d="M12 5a5 5 0 00-5 5c0 1.25.46 2.39 1.22 3.27m7.56 0A5 5 0 0017 10"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <Path
      d="M9.17 17.5a2.5 2.5 0 005.66 0"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <Path
      d="M12 9a1 1 0 00-1 1v4a1 1 0 002 0v-4a1 1 0 00-1-1z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <Path
      d="M6 18c1.37 1.86 3.55 3 6 3s4.63-1.14 6-3"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </Svg>
));
FingerprintIcon.displayName = 'FingerprintIcon';

export const BiometricLoginScreen: React.FC = () => {
  const signIn = useAppStore((s) => s.signIn);

  const ripple1Scale = useSharedValue(1);
  const ripple1Opacity = useSharedValue(0.6);
  const ripple2Scale = useSharedValue(1);
  const ripple2Opacity = useSharedValue(0.4);

  const fingerprintScale = useSharedValue(1);
  const successAnimation = useSharedValue(0);

  useEffect(() => {
    ripple1Scale.value = withRepeat(
      withTiming(2, { duration: 2000, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
    ripple1Opacity.value = withRepeat(
      withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );

    ripple2Scale.value = withRepeat(
      withDelay(1000, withTiming(2, { duration: 2000, easing: Easing.out(Easing.ease) })),
      -1,
      false,
    );
    ripple2Opacity.value = withRepeat(
      withDelay(1000, withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) })),
      -1,
      false,
    );
  }, [ripple1Scale, ripple1Opacity, ripple2Scale, ripple2Opacity]);

  const animatedRipple1 = useAnimatedStyle(() => ({
    transform: [{ scale: ripple1Scale.value }],
    opacity: ripple1Opacity.value,
  }));

  const animatedRipple2 = useAnimatedStyle(() => ({
    transform: [{ scale: ripple2Scale.value }],
    opacity: ripple2Opacity.value,
  }));

  const animatedFingerprint = useAnimatedStyle(() => {
    return {
      transform: [{ scale: fingerprintScale.value }],
      borderColor: successAnimation.value === 1 ? COLORS.success : COLORS.surfaceBorder,
      backgroundColor:
        successAnimation.value === 1 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.03)',
    };
  });

  const handleBiometricPress = useCallback(() => {
    Vibration.vibrate(50);
    fingerprintScale.value = withSequence(
      withTiming(0.9, { duration: 100 }),
      withTiming(1.1, { duration: 150 }),
      withTiming(1, { duration: 100 }),
    );
    successAnimation.value = withTiming(1, { duration: 300 });

    setTimeout(() => {
      signIn({
        token: `demo-${Date.now().toString(36)}`,
        userId: 'naing-lynn',
        issuedAt: Date.now(),
      }).catch((err: unknown) => {
        if (err instanceof SecureStorageError) {
          const { title, message } = explainSecureStorageError(err.reason);
          Alert.alert(title, message);
        } else {
          Alert.alert(
            'Sign-in failed',
            'An unexpected error occurred while signing in. Please restart the app and try again.',
          );
        }
      });
    }, 800);
  }, [fingerprintScale, successAnimation, signIn]);

  return (
    <BaseScreen style={styles.content}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <Defs>
              <LinearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={COLORS.secondary} />
                <Stop offset="100%" stopColor={COLORS.primary} />
              </LinearGradient>
            </Defs>
            <Circle cx="20" cy="20" r="18" fill="url(#logoGrad)" />
            <Path d="M13 22l7-10 7 10H13z" fill={COLORS.white} opacity="0.9" />
          </Svg>
        </View>
        <Typography variant="h2" align="center" style={styles.title}>
          AEON BANK
        </Typography>
        <Typography variant="body" align="center" color={COLORS.textSecondary}>
          Next-Gen Digital Banking
        </Typography>
      </View>

      <View style={styles.biometricArea}>
        <View style={styles.rippleContainer}>
          <Animated.View style={[styles.ripple, animatedRipple1]} />
          <Animated.View style={[styles.ripple, animatedRipple2]} />

          <Pressable onPress={handleBiometricPress} accessibilityRole="button" accessibilityLabel="Sign in with biometrics">
            <Animated.View style={[styles.fingerprintBtn, animatedFingerprint]}>
              <FingerprintIcon color={COLORS.white} />
            </Animated.View>
          </Pressable>
        </View>

        <Typography variant="bodyBold" align="center" style={styles.authPrompt}>
          Tap to Sign In with FaceID / TouchID
        </Typography>
        <Typography variant="caption" align="center" color={COLORS.textTertiary}>
          Simulated biometrics for evaluation purposes
        </Typography>
      </View>

      <View style={styles.footer}>
        <Typography variant="caption" align="center" color={COLORS.textTertiary}>
          Secured by AEON SafeLink™
        </Typography>
      </View>
    </BaseScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: SPACING.xl,
  },
  header: {
    marginTop: 60,
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: SPACING.md,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  title: {
    letterSpacing: 2,
    marginBottom: SPACING.xs,
  },
  biometricArea: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.xxl,
  },
  rippleContainer: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: SPACING.xl,
  },
  ripple: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: COLORS.secondary,
  },
  fingerprintBtn: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  authPrompt: {
    marginBottom: SPACING.xs,
  },
  footer: {
    marginBottom: 20,
  },
});
