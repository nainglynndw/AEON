import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Typography } from '../../../../core/components/Typography';
import { COLORS, SPACING } from '../../../../core/theme/theme';

interface EmptyTransactionListProps {
  showClearAction: boolean;
  onClearFilters: () => void;
}

const EmptyTransactionListInner: React.FC<EmptyTransactionListProps> = ({
  showClearAction,
  onClearFilters,
}) => (
  <View style={styles.container}>
    <Typography variant="body" color={COLORS.textSecondary} align="center">
      No matching transactions found.
    </Typography>
    {showClearAction && (
      <Pressable onPress={onClearFilters} style={styles.button} accessibilityRole="button">
        <Typography variant="bodyBold" color={COLORS.accent}>
          Clear Filters
        </Typography>
      </Pressable>
    )}
  </View>
);

export const EmptyTransactionList = memo(EmptyTransactionListInner);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: SPACING.xl,
  },
  button: {
    marginTop: SPACING.md,
    padding: SPACING.sm,
  },
});
