import React, { memo, useCallback } from 'react';
import { StyleSheet, ViewStyle, ActivityIndicator, Pressable, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Rect } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Typography } from './Typography';
import { BORDER_RADIUS, COLORS, FONTS, SPACING } from '../theme/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GradientButtonProps {
  onPress: () => void;
  title: string;
  colors?: readonly [string, string];
  style?: ViewStyle;
  loading?: boolean;
  disabled?: boolean;
}

const GradientButtonInner: React.FC<GradientButtonProps> = ({
  onPress,
  title,
  colors,
  style,
  loading = false,
  disabled = false,
}) => {
  const scale = useSharedValue(1);
  const [startColor, endColor] = colors ?? COLORS.primaryGradient;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.96, { damping: 10, stiffness: 200 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 10, stiffness: 200 });
  }, [scale]);

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[styles.buttonContainer, animatedStyle, style, disabled && styles.disabled]}
    >
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <SvgGradient id="btnGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={startColor} />
              <Stop offset="100%" stopColor={endColor} />
            </SvgGradient>
          </Defs>
          <Rect width="100%" height="100%" rx={BORDER_RADIUS.md} fill="url(#btnGrad)" />
        </Svg>
      </View>

      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Typography variant="bodyBold" color={COLORS.white} style={styles.text}>
            {title}
          </Typography>
        )}
      </View>
    </AnimatedPressable>
  );
};

export const GradientButton = memo(GradientButtonInner);

const styles = StyleSheet.create({
  buttonContainer: {
    height: 52,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  text: {
    fontFamily: FONTS.bold,
  },
  disabled: {
    opacity: 0.5,
    shadowOpacity: 0,
    elevation: 0,
  },
});
