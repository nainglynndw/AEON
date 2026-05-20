import React, { memo, useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  Vibration,
  View,
} from 'react-native';
import { GlassCard } from '../../../../core/components/GlassCard';
import { GradientButton } from '../../../../core/components/GradientButton';
import { Icon } from '../../../../core/components/Icon';
import { Typography } from '../../../../core/components/Typography';
import { BORDER_RADIUS, COLORS, FONTS, SPACING } from '../../../../core/theme/theme';

interface SendMoneyModalProps {
  visible: boolean;
  balance: number;
  isSending: boolean;
  onClose: () => void;
  onSend: (recipient: string, amount: number, description: string) => Promise<boolean>;
}

const SendMoneyModalInner: React.FC<SendMoneyModalProps> = ({
  visible,
  balance,
  isSending,
  onClose,
  onSend,
}) => {
  const [recipient, setRecipient] = useState('');
  const [description, setDescription] = useState('');
  const [amountVal, setAmountVal] = useState('');
  const [success, setSuccess] = useState(false);

  const reset = useCallback(() => {
    setSuccess(false);
    setRecipient('');
    setDescription('');
    setAmountVal('');
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  const handleSubmit = useCallback(async () => {
    const parsedAmount = parseFloat(amountVal);
    if (
      !recipient.trim() ||
      !description.trim() ||
      isNaN(parsedAmount) ||
      parsedAmount <= 0
    ) {
      Alert.alert('Invalid Input', 'Please enter valid recipient, description, and amount.');
      return;
    }
    if (parsedAmount > balance) {
      Alert.alert('Insufficient Balance', 'You do not have enough funds to make this transfer.');
      return;
    }
    const ok = await onSend(recipient, parsedAmount, description);
    if (ok) {
      setSuccess(true);
      Vibration.vibrate([0, 100, 50, 150]);
      setTimeout(handleClose, 1500);
    } else {
      Alert.alert('Error', 'Failed to complete transaction.');
    }
  }, [amountVal, recipient, description, balance, onSend, handleClose]);

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <GlassCard style={styles.card}>
            {success ? (
              <View style={styles.successContainer}>
                <View style={styles.successIconOuter}>
                  <View style={styles.successIcon}>
                    <Icon name="bell" color={COLORS.white} />
                  </View>
                </View>
                <Typography variant="title" align="center" style={styles.successTitle}>
                  Transfer Successful!
                </Typography>
                <Typography variant="body" align="center" color={COLORS.textSecondary}>
                  RM {parseFloat(amountVal).toFixed(2)} sent to {recipient}.
                </Typography>
              </View>
            ) : (
              <View>
                <View style={styles.header}>
                  <Typography variant="title">Send Money</Typography>
                  <Pressable onPress={handleClose} style={styles.closeBtn} accessibilityRole="button">
                    <Typography variant="bodyBold" color={COLORS.textSecondary}>
                      X
                    </Typography>
                  </Pressable>
                </View>

                <Typography variant="caption" color={COLORS.textSecondary} style={styles.inputLabel}>
                  RECIPIENT NAME
                </Typography>
                <TextInput
                  value={recipient}
                  onChangeText={setRecipient}
                  placeholder="Enter recipient name"
                  placeholderTextColor={COLORS.textTertiary}
                  style={styles.textInput}
                  autoCorrect={false}
                  autoCapitalize="words"
                />

                <Typography variant="caption" color={COLORS.textSecondary} style={styles.inputLabel}>
                  TRANSFER DESCRIPTION
                </Typography>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Dinner, bill split, etc."
                  placeholderTextColor={COLORS.textTertiary}
                  style={styles.textInput}
                />

                <Typography variant="caption" color={COLORS.textSecondary} style={styles.inputLabel}>
                  AMOUNT (RM)
                </Typography>
                <TextInput
                  value={amountVal}
                  onChangeText={setAmountVal}
                  placeholder="0.00"
                  placeholderTextColor={COLORS.textTertiary}
                  keyboardType="decimal-pad"
                  style={[styles.textInput, styles.amountInput]}
                />

                <GradientButton
                  title="Confirm Transfer"
                  onPress={handleSubmit}
                  loading={isSending}
                  style={styles.submitBtn}
                />
              </View>
            )}
          </GlassCard>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export const SendMoneyModal = memo(SendMoneyModalInner);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  container: {
    width: '100%',
  },
  card: {
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: SPACING.lg,
    paddingBottom: 40,
    backgroundColor: '#160F25',
    borderColor: 'rgba(255,255,255,0.05)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  closeBtn: {
    padding: SPACING.sm,
  },
  inputLabel: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    marginBottom: SPACING.xs,
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    color: COLORS.white,
    fontFamily: FONTS.regular,
    fontSize: 15,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  amountInput: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: COLORS.accent,
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: SPACING.sm,
  },
  successContainer: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  successIconOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  successIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successTitle: {
    marginBottom: SPACING.xs,
    fontFamily: FONTS.bold,
  },
});
