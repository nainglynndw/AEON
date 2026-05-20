import React, { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeInDown, SlideInDown } from 'react-native-reanimated';
import { BaseScreen } from '../../../../core/components/BaseScreen';
import { GradientButton } from '../../../../core/components/GradientButton';
import { Icon } from '../../../../core/components/Icon';
import { Typography } from '../../../../core/components/Typography';
import { BORDER_RADIUS, COLORS, SPACING } from '../../../../core/theme/theme';
import { useSelectedTransaction } from '../store/transactionStore';
import type { RootStackScreenProps } from '../../../../core/navigation/types';
import { ReceiptCard } from '../components/ReceiptCard';

type Props = RootStackScreenProps<'TransactionDetail'>;

export const TransactionDetailScreen: React.FC<Props> = ({ navigation }) => {
  const selectedTransaction = useSelectedTransaction();
  const handleGoBack = useCallback(() => navigation.goBack(), [navigation]);

  const data = useMemo(() => {
    if (!selectedTransaction) {
      return null;
    }
    const tx = selectedTransaction;
    const isIncoming = tx.type === 'incoming';
    const formattedAmount = `${isIncoming ? '+' : '-'}RM ${Math.abs(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    const formattedDate = new Date(tx.transferDate).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    return { tx, isIncoming, formattedAmount, formattedDate };
  }, [selectedTransaction]);

  const handleShare = useCallback(async () => {
    if (!data) {
      return;
    }
    const { tx, isIncoming, formattedDate } = data;
    const message = `AEON Bank Transfer Receipt
-----------------------------
Reference ID: ${tx.refId}
Description: ${tx.transferName}
Recipient: ${tx.recipientName}
Date: ${formattedDate}
Amount: ${isIncoming ? '+' : '-'}RM ${Math.abs(tx.amount).toFixed(2)}
Status: SUCCESSFUL
-----------------------------
Generated via AEON Next Mobile app`;
    try {
      await Share.share({ message, title: 'AEON Bank Transfer Receipt' });
    } catch {
    }
  }, [data]);

  if (!data) {
    return (
      <BaseScreen>
        <View style={styles.center}>
          <Typography variant="body">No transaction selected</Typography>
          <GradientButton title="Go Back" onPress={handleGoBack} style={styles.goBackBtn} />
        </View>
      </BaseScreen>
    );
  }

  const { tx, isIncoming, formattedAmount, formattedDate } = data;

  return (
    <BaseScreen style={styles.content}>
      <View style={styles.header}>
        <Pressable onPress={handleGoBack} style={styles.backBtn} accessibilityRole="button">
          <Typography variant="bodyBold" color={COLORS.textSecondary}>
            Back
          </Typography>
        </Pressable>
        <Typography variant="title">Receipt Details</Typography>
        <Pressable onPress={handleShare} style={styles.shareBtn} accessibilityRole="button">
          <Icon name="share" color={COLORS.white} size={20} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View
          entering={SlideInDown.duration(520).easing(Easing.out(Easing.cubic))}
          style={styles.receiptContainer}
        >
          <ReceiptCard
            transaction={tx}
            formattedAmount={formattedAmount}
            formattedDate={formattedDate}
            isIncoming={isIncoming}
          />
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(340).duration(420).easing(Easing.out(Easing.cubic))}
          style={styles.actionsContainer}
        >
          <GradientButton title="Share Receipt" onPress={handleShare} style={styles.shareReceiptBtn} />
          <Pressable onPress={handleGoBack} style={styles.closeReceiptBtn} accessibilityRole="button">
            <Typography variant="bodyBold" color={COLORS.textSecondary} align="center">
              Close Receipt
            </Typography>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </BaseScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  goBackBtn: {
    marginTop: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    height: 56,
  },
  backBtn: {
    padding: SPACING.xs,
  },
  shareBtn: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  receiptContainer: {
    marginBottom: SPACING.lg,
  },
  actionsContainer: {
    paddingHorizontal: SPACING.xs,
  },
  shareReceiptBtn: {
    marginBottom: SPACING.md,
  },
  closeReceiptBtn: {
    paddingVertical: SPACING.md,
  },
});
