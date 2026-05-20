import React, { memo, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { GlassCard } from '../../../../core/components/GlassCard';
import { Icon } from '../../../../core/components/Icon';
import { Typography } from '../../../../core/components/Typography';
import { COLORS, SPACING } from '../../../../core/theme/theme';
import { Transaction } from '../../domain/entities/Transaction';
import { CATEGORY_MAP, CategoryMeta, FALLBACK_META } from './categoryMap';

interface TransactionRowProps {
  item: Transaction;
  index: number;
  onPress: (item: Transaction) => void;
}

const TransactionRowInner: React.FC<TransactionRowProps> = ({ item, index, onPress }) => {
  const meta: CategoryMeta = CATEGORY_MAP[item.category] ?? FALLBACK_META;
  const isIncoming = item.type === 'incoming';
  const formattedAmount = `${isIncoming ? '+' : ''}RM ${Math.abs(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  const formattedDate = new Date(item.transferDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handlePress = useCallback(() => onPress(item), [item, onPress]);

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 10) * 55)
        .duration(380)
        .easing(Easing.out(Easing.cubic))}
      layout={LinearTransition.duration(300).easing(Easing.out(Easing.cubic))}
    >
      <GlassCard onPress={handlePress} style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.iconBubble, { backgroundColor: `${meta.color}15` }]}>
            <Icon name={meta.icon} color={meta.color} size={18} />
          </View>

          <View style={styles.info}>
            <Typography variant="bodyBold" numberOfLines={1}>
              {item.transferName}
            </Typography>
            <Typography variant="caption" color={COLORS.textSecondary}>
              {meta.label} • {formattedDate}
            </Typography>
          </View>

          <Typography
            variant="amount"
            color={isIncoming ? COLORS.success : COLORS.white}
            style={styles.amount}
          >
            {formattedAmount}
          </Typography>
        </View>
      </GlassCard>
    </Animated.View>
  );
};

export const TransactionRow = memo(TransactionRowInner);

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.sm,
    padding: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  amount: {
    fontSize: 14.5,
    textAlign: 'right',
  },
});
