import React, { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Typography } from '../../../../core/components/Typography';
import { BORDER_RADIUS, COLORS, FONTS, SPACING } from '../../../../core/theme/theme';

interface BalanceSummaryProps {
  balance: number;
  income: number;
  expense: number;
  currency?: string;
}

function format(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2 });
}

const BalanceSummaryInner: React.FC<BalanceSummaryProps> = ({
  balance,
  income,
  expense,
  currency = 'RM',
}) => {
  const formatted = useMemo(
    () => ({
      balance: format(balance),
      income: format(income),
      expense: format(expense),
    }),
    [balance, income, expense],
  );

  return (
    <View style={styles.container}>
      <Typography variant="caption" color={COLORS.textSecondary} align="center">
        TOTAL AVAILABLE BALANCE
      </Typography>
      <Typography variant="h1" align="center" style={styles.balance}>
        {currency} {formatted.balance}
      </Typography>

      <View style={styles.bar}>
        <View style={styles.stat}>
          <View style={[styles.dot, styles.dotIn]} />
          <View>
            <Typography variant="caption" color={COLORS.textTertiary}>
              INFLOW
            </Typography>
            <Typography variant="bodyBold" color={COLORS.success}>
              +{currency} {formatted.income}
            </Typography>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <View style={[styles.dot, styles.dotOut]} />
          <View>
            <Typography variant="caption" color={COLORS.textTertiary}>
              OUTFLOW
            </Typography>
            <Typography variant="bodyBold" color={COLORS.error}>
              -{currency} {formatted.expense}
            </Typography>
          </View>
        </View>
      </View>
    </View>
  );
};

export const BalanceSummary = memo(BalanceSummaryInner);

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
    alignItems: 'center',
  },
  balance: {
    fontSize: 38,
    lineHeight: 48,
    marginVertical: SPACING.xs,
    fontFamily: FONTS.bold,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '90%',
    marginTop: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingLeft: SPACING.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.sm,
  },
  dotIn: {
    backgroundColor: COLORS.success,
  },
  dotOut: {
    backgroundColor: COLORS.error,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.surfaceBorder,
  },
});
