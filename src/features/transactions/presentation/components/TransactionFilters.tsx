import React, { memo, useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SPACING } from '../../../../core/theme/theme';
import { TransactionCategory, TransactionFilters as Filters } from '../../domain/entities/Transaction';
import { CATEGORY_MAP, CategoryMeta } from './categoryMap';
import { FilterChip } from './FilterChip';

type TypeKey = 'all' | 'incoming' | 'outgoing';
type CategoryKey = TransactionCategory | 'all';

interface TransactionFiltersProps {
  filters: Filters;
  onChangeType: (type: TypeKey) => void;
  onChangeCategory: (category: CategoryKey) => void;
}

const TransactionFiltersInner: React.FC<TransactionFiltersProps> = ({
  filters,
  onChangeType,
  onChangeCategory,
}) => {
  const categoryEntries = useMemo(
    () => Object.entries(CATEGORY_MAP) as Array<[TransactionCategory, CategoryMeta]>,
    [],
  );

  const selectAll = useCallback(() => onChangeType('all'), [onChangeType]);
  const selectIncoming = useCallback(() => onChangeType('incoming'), [onChangeType]);
  const selectOutgoing = useCallback(() => onChangeType('outgoing'), [onChangeType]);
  const selectAllCategory = useCallback(() => onChangeCategory('all'), [onChangeCategory]);

  return (
    <View style={styles.section}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.content}
      >
        <FilterChip label="All Flows" isSelected={filters.type === 'all'} onPress={selectAll} />
        <FilterChip label="Money In" isSelected={filters.type === 'incoming'} onPress={selectIncoming} />
        <FilterChip label="Money Out" isSelected={filters.type === 'outgoing'} onPress={selectOutgoing} />
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.content}
      >
        <FilterChip label="All Categories" isSelected={filters.category === 'all'} onPress={selectAllCategory} />
        {categoryEntries.map(([key, value]) => (
          <FilterChip
            key={key}
            label={value.label}
            isSelected={filters.category === key}
            onPress={() => onChangeCategory(key)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export const TransactionFilters = memo(TransactionFiltersInner);

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.md,
  },
  scroll: {
    maxHeight: 40,
    marginVertical: SPACING.xs,
  },
  content: {
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
});
