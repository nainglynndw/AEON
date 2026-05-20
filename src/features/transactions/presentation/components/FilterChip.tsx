import React, { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Typography } from '../../../../core/components/Typography';
import { BORDER_RADIUS, COLORS, FONTS, SPACING } from '../../../../core/theme/theme';

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

const FilterChipInner: React.FC<FilterChipProps> = ({ label, isSelected, onPress }) => (
  <Pressable
    onPress={onPress}
    style={[styles.chip, isSelected ? styles.chipSelected : styles.chipUnselected]}
    accessibilityRole="button"
    accessibilityState={{ selected: isSelected }}
  >
    <Typography
      variant="caption"
      color={isSelected ? COLORS.white : COLORS.textSecondary}
      style={styles.text}
    >
      {label}
    </Typography>
  </Pressable>
);

export const FilterChip = memo(FilterChipInner);

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    marginRight: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  chipSelected: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  chipUnselected: {
    borderColor: COLORS.surfaceBorder,
  },
  text: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
  },
});
