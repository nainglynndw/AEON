import React, { memo } from 'react';
import { View, StyleSheet, ViewStyle, Pressable } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../theme/theme';

interface GlassCardProps {
  style?: ViewStyle | ViewStyle[];
  children: React.ReactNode;
  onPress?: () => void;
  borderActive?: boolean;
}

const GlassCardInner: React.FC<GlassCardProps> = ({
  style,
  children,
  onPress,
  borderActive = false,
}) => {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          borderActive && styles.activeBorder,
          pressed && styles.pressed,
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={[styles.card, borderActive && styles.activeBorder, style]}>
      {children}
    </View>
  );
};

export const GlassCard = memo(GlassCardInner);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
  },
  activeBorder: {
    borderColor: COLORS.secondary,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
