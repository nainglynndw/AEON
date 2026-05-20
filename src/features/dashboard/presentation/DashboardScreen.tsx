import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { BaseScreen } from '../../../core/components/BaseScreen';
import { SPACING } from '../../../core/theme/theme';
import {
  useAppStore,
  useBalance,
  useIncomeExpense,
  useIsCardFrozen,
  useIsSending,
  useProfile,
} from '../../transactions/presentation/store/transactionStore';
import type { RootStackScreenProps } from '../../../core/navigation/types';
import { TransactionCategory } from '../../transactions/domain/entities/Transaction';
import { DashboardHeader } from './components/DashboardHeader';
import { DebitCard } from './components/DebitCard';
import { BalanceSummary } from './components/BalanceSummary';
import { QuickActions } from './components/QuickActions';
import { FlowAnalyticsChart } from './components/FlowAnalyticsChart';
import { SendMoneyModal } from './components/SendMoneyModal';

type Props = RootStackScreenProps<'Dashboard'>;

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const balance = useBalance();
  const { income, expense } = useIncomeExpense();
  const isCardFrozen = useIsCardFrozen();
  const isSending = useIsSending();
  const profile = useProfile();
  const toggleFreezeCard = useAppStore((s) => s.toggleFreezeCard);
  const sendMoney = useAppStore((s) => s.sendMoney);
  const fetchTransactions = useAppStore((s) => s.fetchTransactions);
  const fetchProfile = useAppStore((s) => s.fetchProfile);
  const resetSession = useAppStore((s) => s.resetSession);

  const [sendModalVisible, setSendModalVisible] = useState(false);

  useEffect(() => {
    void fetchTransactions();
    void fetchProfile();
  }, [fetchTransactions, fetchProfile]);

  const handleLogout = useCallback(() => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          resetSession().catch(() => undefined);
        },
      },
    ]);
  }, [resetSession]);

  const handleViewTransactions = useCallback(() => {
    navigation.navigate('TransactionsList');
  }, [navigation]);

  const handleOpenSend = useCallback(() => {
    if (isCardFrozen) {
      Alert.alert('Card Frozen', 'Please unfreeze your card to send money.');
      return;
    }
    setSendModalVisible(true);
  }, [isCardFrozen]);

  const handleCloseSend = useCallback(() => setSendModalVisible(false), []);

  const handleSendMoney = useCallback(
    (recipient: string, amount: number, description: string) =>
      sendMoney(recipient, amount, description, 'transfer' satisfies TransactionCategory),
    [sendMoney],
  );

  return (
    <BaseScreen>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <DashboardHeader fullName={profile?.fullName ?? '—'} onLogout={handleLogout} />
        <DebitCard card={profile?.card ?? null} isFrozen={isCardFrozen} />
        <BalanceSummary balance={balance} income={income} expense={expense} />
        <QuickActions
          isCardFrozen={isCardFrozen}
          onSend={handleOpenSend}
          onHistory={handleViewTransactions}
          onToggleFreeze={toggleFreezeCard}
        />
        <FlowAnalyticsChart income={income} expense={expense} />
      </ScrollView>

      <SendMoneyModal
        visible={sendModalVisible}
        balance={balance}
        isSending={isSending}
        onClose={handleCloseSend}
        onSend={handleSendMoney}
      />
    </BaseScreen>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
});
