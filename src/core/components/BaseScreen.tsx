import React, { memo } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Rect, Circle } from 'react-native-svg';

interface BaseScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  safe?: boolean;
}

const BaseScreenInner: React.FC<BaseScreenProps> = ({
  children,
  style,
  safe = true,
}) => {
  const content = <View style={[styles.content, style]}>{children}</View>;

  return (
    <View style={styles.container}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <SvgGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#0B0714" />
              <Stop offset="50%" stopColor="#160F25" />
              <Stop offset="100%" stopColor="#08050D" />
            </SvgGradient>
            <SvgGradient id="glowPurple" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#68217A" stopOpacity="0.15" />
              <Stop offset="100%" stopColor="#BA27B5" stopOpacity="0" />
            </SvgGradient>
            <SvgGradient id="glowTeal" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#00F2FE" stopOpacity="0.08" />
              <Stop offset="100%" stopColor="#4FACFE" stopOpacity="0" />
            </SvgGradient>
          </Defs>

          <Rect width="100%" height="100%" fill="url(#bgGrad)" />

          <Circle cx="80%" cy="15%" r="200" fill="url(#glowPurple)" />
          <Circle cx="-10%" cy="65%" r="220" fill="url(#glowTeal)" />
          <Circle cx="50%" cy="95%" r="180" fill="url(#glowPurple)" />
        </Svg>
      </View>

      {safe ? (
        <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom']}>
          {content}
        </SafeAreaView>
      ) : (
        content
      )}
    </View>
  );
};

export const BaseScreen = memo(BaseScreenInner);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0714',
  },
  safeContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
