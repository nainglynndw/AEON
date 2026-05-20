import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Typography } from '../../../../core/components/Typography';
import { COLORS, SPACING } from '../../../../core/theme/theme';

interface ReceiptRowProps {
  label: string;
  value: string;
  showSeparator?: boolean;
}

const ReceiptRowInner: React.FC<ReceiptRowProps> = ({ label, value, showSeparator = true }) => (
  <View style={styles.container}>
    <View style={styles.row}>
      <Typography variant="caption" color={COLORS.textSecondary}>
        {label}
      </Typography>
      <Typography variant="bodyBold" style={styles.value}>
        {value}
      </Typography>
    </View>
    {showSeparator && <View style={styles.separator} />}
  </View>
);

export const ReceiptRow = memo(ReceiptRowInner);

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  value: {
    fontSize: 14,
    color: COLORS.white,
    textAlign: 'right',
    maxWidth: '65%',
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
});
