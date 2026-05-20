import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GlassCard } from '../../../../core/components/GlassCard';
import { Icon } from '../../../../core/components/Icon';
import { Typography } from '../../../../core/components/Typography';
import { COLORS, SPACING } from '../../../../core/theme/theme';

interface QuickActionsProps {
  isCardFrozen: boolean;
  onSend: () => void;
  onHistory: () => void;
  onToggleFreeze: () => void;
}

const QuickActionsInner: React.FC<QuickActionsProps> = ({
  isCardFrozen,
  onSend,
  onHistory,
  onToggleFreeze,
}) => (
  <GlassCard style={styles.card}>
    <Typography variant="title" style={styles.title}>
      Quick Actions
    </Typography>

    <View style={styles.grid}>
      <Pressable onPress={onSend} style={styles.item} accessibilityRole="button">
        <View style={[styles.iconBg, styles.iconAccent]}>
          <Icon name="send" color={COLORS.accent} />
        </View>
        <Typography variant="caption" color={COLORS.textPrimary}>
          Send
        </Typography>
      </Pressable>

      <Pressable onPress={onHistory} style={styles.item} accessibilityRole="button">
        <View style={[styles.iconBg, styles.iconSecondary]}>
          <Icon name="history" color={COLORS.secondary} />
        </View>
        <Typography variant="caption" color={COLORS.textPrimary}>
          History
        </Typography>
      </Pressable>

      <Pressable onPress={onToggleFreeze} style={styles.item} accessibilityRole="button">
        <View style={[styles.iconBg, isCardFrozen ? styles.iconFrozen : styles.iconNeutral]}>
          <Icon
            name={isCardFrozen ? 'lock' : 'unlock'}
            color={isCardFrozen ? COLORS.error : COLORS.textPrimary}
          />
        </View>
        <Typography variant="caption" color={isCardFrozen ? COLORS.error : COLORS.textPrimary}>
          {isCardFrozen ? 'Unfreeze' : 'Freeze'}
        </Typography>
      </Pressable>
    </View>
  </GlassCard>
);

export const QuickActions = memo(QuickActionsInner);

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.lg,
  },
  title: {
    marginBottom: SPACING.md,
    fontSize: 16,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  iconAccent: {
    backgroundColor: 'rgba(0, 242, 254, 0.1)',
  },
  iconSecondary: {
    backgroundColor: 'rgba(186, 39, 181, 0.1)',
  },
  iconFrozen: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  iconNeutral: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
});
