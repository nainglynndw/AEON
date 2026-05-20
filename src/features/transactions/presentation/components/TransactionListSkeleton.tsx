import React, { memo, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { GlassCard } from '../../../../core/components/GlassCard';
import { ShimmerPlaceholder } from '../../../../core/components/ShimmerPlaceholder';
import { SPACING } from '../../../../core/theme/theme';

const TransactionListSkeletonInner: React.FC = () => {
  const rows = useMemo(
    () =>
      Array.from({ length: 6 }).map((_, idx) => (
        <GlassCard key={`skel-${idx}`} style={styles.card}>
          <View style={styles.row}>
            <ShimmerPlaceholder width={40} height={40} borderRadius={20} />
            <View style={styles.info}>
              <ShimmerPlaceholder width="60%" height={16} style={styles.topRow} />
              <ShimmerPlaceholder width="40%" height={12} />
            </View>
            <ShimmerPlaceholder width={80} height={18} />
          </View>
        </GlassCard>
      )),
    [],
  );

  return <ScrollView contentContainerStyle={styles.container}>{rows}</ScrollView>;
};

export const TransactionListSkeleton = memo(TransactionListSkeletonInner);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  card: {
    marginBottom: SPACING.sm,
    padding: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  topRow: {
    marginBottom: 6,
  },
});
