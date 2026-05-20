import React, { memo, useEffect } from 'react';
import { View, StyleSheet, ViewStyle, DimensionValue } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Rect } from 'react-native-svg';

interface ShimmerPlaceholderProps {
  width: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

const ShimmerPlaceholderInner: React.FC<ShimmerPlaceholderProps> = ({
  width,
  height,
  borderRadius = 8,
  style,
}) => {
  const translateX = useSharedValue(-150);

  useEffect(() => {
    translateX.value = withRepeat(
      withTiming(250, { duration: 1200 }),
      -1,
      false
    );
  }, [translateX]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <View style={[styles.container, { width, height, borderRadius }, style]}>
      {}
      <View style={[StyleSheet.absoluteFill, styles.bg]} />

      {}
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        <Svg width="150" height="100%">
          <Defs>
            <SvgGradient id="shimmerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="transparent" />
              <Stop offset="50%" stopColor="rgba(255, 255, 255, 0.08)" />
              <Stop offset="100%" stopColor="transparent" />
            </SvgGradient>
          </Defs>
          <Rect width="150" height="100%" fill="url(#shimmerGrad)" />
        </Svg>
      </Animated.View>
    </View>
  );
};

export const ShimmerPlaceholder = memo(ShimmerPlaceholderInner);

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  bg: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
});
