import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { GlassCard } from '../../../../core/components/GlassCard';
import { Typography } from '../../../../core/components/Typography';
import { BORDER_RADIUS, COLORS, FONTS, SPACING } from '../../../../core/theme/theme';
import { Transaction } from '../../domain/entities/Transaction';
import { ReceiptRow } from './ReceiptRow';

interface ReceiptCardProps {
  transaction: Transaction;
  formattedAmount: string;
  formattedDate: string;
  isIncoming: boolean;
}

const ReceiptCardInner: React.FC<ReceiptCardProps> = ({
  transaction: tx,
  formattedAmount,
  formattedDate,
  isIncoming,
}) => (
  <GlassCard style={styles.card}>
    <View style={styles.ticketHeader}>
      <View style={styles.statusBubble}>
        <View
          style={[
            styles.statusDot,
            { backgroundColor: isIncoming ? COLORS.success : COLORS.secondary },
          ]}
        />
        <Typography
          variant="caption"
          color={isIncoming ? COLORS.success : COLORS.secondary}
          style={styles.statusLabel}
        >
          Successful
        </Typography>
      </View>
    </View>

    <View style={styles.amountHeader}>
      <Typography variant="body" color={COLORS.textSecondary}>
        {isIncoming ? 'Received Amount' : 'Transferred Amount'}
      </Typography>
      <Typography
        variant="h1"
        color={isIncoming ? COLORS.success : COLORS.white}
        style={styles.amount}
      >
        {formattedAmount}
      </Typography>
    </View>

    <View style={styles.body}>
      <ReceiptRow
        label="TRANSACTION TYPE"
        value={isIncoming ? 'Incoming Transfer' : 'Outgoing Transfer'}
      />
      <ReceiptRow label="DESCRIPTION" value={tx.transferName} />
      <ReceiptRow label="RECIPIENT / SENDER" value={tx.recipientName} />
      <ReceiptRow label="REFERENCE ID" value={tx.refId} />
      <ReceiptRow label="DATE & TIME" value={formattedDate} />
      <ReceiptRow label="BANK NAME" value="AEON Bank Berhad" showSeparator={false} />
    </View>

    <View style={styles.ticketFooter}>
      <Typography variant="caption" color={COLORS.textTertiary} align="center">
        Thank you for banking with AEON
      </Typography>
    </View>
  </GlassCard>
);

export const ReceiptCard = memo(ReceiptCardInner);

const styles = StyleSheet.create({
  card: {
    padding: 0,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  ticketHeader: {
    alignItems: 'center',
    paddingTop: SPACING.lg,
  },
  statusBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: SPACING.sm,
  },
  statusLabel: {
    fontFamily: FONTS.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 10,
  },
  amountHeader: {
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  amount: {
    fontSize: 32,
    marginTop: 6,
    fontFamily: FONTS.bold,
  },
  body: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  ticketFooter: {
    padding: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: 'transparent',
    borderTopColor: COLORS.surfaceBorder,
  },
});
