import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  ListRenderItem,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { BaseScreen } from '../../../../core/components/BaseScreen';
import { Typography } from '../../../../core/components/Typography';
import { COLORS, SPACING } from '../../../../core/theme/theme';
import {
  useAppStore,
  useFilters,
  useIsLoading,
  useTransactions,
} from '../store/transactionStore';
import { Transaction } from '../../domain/entities/Transaction';
import type { RootStackScreenProps } from '../../../../core/navigation/types';
import { SearchBar } from '../components/SearchBar';
import { TransactionFilters } from '../components/TransactionFilters';
import { TransactionRow } from '../components/TransactionRow';
import { TransactionListSkeleton } from '../components/TransactionListSkeleton';
import { EmptyTransactionList } from '../components/EmptyTransactionList';

type Props = RootStackScreenProps<'TransactionsList'>;

export const TransactionListScreen: React.FC<Props> = ({ navigation }) => {
  const transactions = useTransactions();
  const isLoading = useIsLoading();
  const filters = useFilters();
  const setFilters = useAppStore((s) => s.setFilters);
  const clearFilters = useAppStore((s) => s.clearFilters);
  const fetchTransactions = useAppStore((s) => s.fetchTransactions);
  const setSelectedTransaction = useAppStore((s) => s.setSelectedTransaction);

  const [searchText, setSearchText] = useState(filters.searchQuery ?? '');

  useEffect(() => {
    if (transactions.length === 0) {
      void fetchTransactions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchTransactions]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setFilters({ searchQuery: searchText });
    }, 300);
    return () => clearTimeout(handler);
  }, [searchText, setFilters]);

  const handleRefresh = useCallback(() => {
    void fetchTransactions();
  }, [fetchTransactions]);

  const handleTransactionPress = useCallback(
    (item: Transaction) => {
      setSelectedTransaction(item);
      navigation.navigate('TransactionDetail');
    },
    [navigation, setSelectedTransaction],
  );

  const handleClearAllFilters = useCallback(() => {
    setSearchText('');
    clearFilters();
  }, [clearFilters]);

  const handleSelectType = useCallback(
    (typeKey: Parameters<typeof setFilters>[0]['type']) => setFilters({ type: typeKey }),
    [setFilters],
  );
  const handleSelectCategory = useCallback(
    (categoryKey: Parameters<typeof setFilters>[0]['category']) =>
      setFilters({ category: categoryKey }),
    [setFilters],
  );

  const renderItem = useCallback<ListRenderItem<Transaction>>(
    ({ item, index }) => (
      <TransactionRow item={item} index={index} onPress={handleTransactionPress} />
    ),
    [handleTransactionPress],
  );

  const keyExtractor = useCallback((item: Transaction) => item.refId, []);

  const hasActiveFilters =
    Boolean(filters.searchQuery) || filters.type !== 'all' || filters.category !== 'all';

  return (
    <BaseScreen style={styles.content}>
      <View style={styles.header}>
        <Pressable onPress={navigation.goBack} style={styles.backBtn} accessibilityRole="button">
          <Typography variant="bodyBold" color={COLORS.textSecondary}>
            Back
          </Typography>
        </Pressable>
        <Typography variant="title">Transactions</Typography>
        <View style={styles.headerSpacer} />
      </View>

      <SearchBar value={searchText} onChangeText={setSearchText} />

      <TransactionFilters
        filters={filters}
        onChangeType={handleSelectType}
        onChangeCategory={handleSelectCategory}
      />

      {isLoading && transactions.length === 0 ? (
        <TransactionListSkeleton />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={[styles.listContainer, styles.listGrow]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={handleRefresh}
              tintColor={COLORS.secondary}
              colors={[COLORS.secondary]}
            />
          }
          ListEmptyComponent={
            <EmptyTransactionList
              showClearAction={hasActiveFilters}
              onClearFilters={handleClearAllFilters}
            />
          }
        />
      )}
    </BaseScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    height: 56,
  },
  headerSpacer: {
    width: 45,
  },
  backBtn: {
    padding: SPACING.xs,
  },
  listContainer: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  listGrow: {
    flexGrow: 1,
  },
});
