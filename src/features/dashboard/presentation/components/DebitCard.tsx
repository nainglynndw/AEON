import React, { memo, useCallback, useEffect, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Vibration, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { Typography } from '../../../../core/components/Typography';
import { Icon } from '../../../../core/components/Icon';
import { BORDER_RADIUS, COLORS, FONTS, SHADOWS, SPACING } from '../../../../core/theme/theme';
import type { DebitCard as DebitCardModel } from '../../../account/domain/entities/Card';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - SPACING.md * 2;
const CARD_HEIGHT = Math.round(CARD_WIDTH * 0.63);

interface DebitCardProps {
  card: DebitCardModel | null;
  isFrozen: boolean;
}

const DebitCardInner: React.FC<DebitCardProps> = ({ card, isFrozen }) => {
  const cardRotation = useSharedValue(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const freezeProgress = useSharedValue(0);

  useEffect(() => {
    freezeProgress.value = withTiming(isFrozen ? 1 : 0, { duration: 400 });
  }, [freezeProgress, isFrozen]);

  const handleFlip = useCallback(() => {
    if (isFrozen) {
      Vibration.vibrate(40);
      return;
    }
    Vibration.vibrate(20);
    const next = isFlipped ? 0 : 180;
    cardRotation.value = withSpring(next, { damping: 15, stiffness: 90 });
    setIsFlipped((f) => !f);
  }, [cardRotation, isFlipped, isFrozen]);

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(cardRotation.value, [0, 180], [0, 180])}deg` }],
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(cardRotation.value, [0, 180], [180, 360])}deg` }],
  }));

  const freezeStyle = useAnimatedStyle(() => ({
    opacity: freezeProgress.value,
    transform: [{ scale: interpolate(freezeProgress.value, [0, 1], [0.95, 1]) }],
  }));

  return (
    <View style={styles.container}>
      <Typography variant="caption" color={COLORS.textTertiary} style={styles.label}>
        AEON Debit Card • Tap to Flip
      </Typography>

      <Pressable
        onPress={handleFlip}
        style={styles.pressable}
        accessibilityRole="button"
        accessibilityLabel={`Flip debit card${isFrozen ? ' — currently frozen' : ''}`}
      >
        <Animated.View style={[styles.front, frontStyle]}>
          <Svg style={StyleSheet.absoluteFill} width={CARD_WIDTH} height={CARD_HEIGHT}>
            <Defs>
              <SvgGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#8C2E9A" />
                <Stop offset="50%" stopColor="#68217A" />
                <Stop offset="100%" stopColor="#2E043B" />
              </SvgGradient>
            </Defs>
            <Rect width={CARD_WIDTH} height={CARD_HEIGHT} rx={BORDER_RADIUS.lg} fill="url(#cardGrad)" />
            <Circle cx="80%" cy="20%" r="90" fill={COLORS.secondary} opacity="0.2" />
            <Circle cx="90%" cy="40%" r="60" fill={COLORS.accent} opacity="0.1" />
          </Svg>

          <View style={styles.row}>
            <Typography variant="title" style={styles.brand}>
              AEON Bank
            </Typography>
            <Typography variant="caption" color="rgba(255, 255, 255, 0.6)">
              {card?.brand ?? '—'}
            </Typography>
          </View>

          <View style={styles.chip} />

          <Typography variant="amount" color={COLORS.white} style={styles.number}>
            ••••  ••••  ••••  {card?.last4 ?? '••••'}
          </Typography>

          <View style={styles.footerRow}>
            <View>
              <Typography variant="caption" color="rgba(255,255,255,0.4)" style={styles.microLabel}>
                CARD HOLDER
              </Typography>
              <Typography variant="caption" color={COLORS.white} style={styles.value}>
                {card?.holderName ?? '—'}
              </Typography>
            </View>
            <View style={styles.expiryColumn}>
              <Typography variant="caption" color="rgba(255,255,255,0.4)" style={styles.microLabel}>
                EXPIRES
              </Typography>
              <Typography variant="caption" color={COLORS.white} style={styles.value}>
                {card?.expiry ?? '—'}
              </Typography>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={[styles.back, backStyle]}>
          <Svg style={StyleSheet.absoluteFill} width={CARD_WIDTH} height={CARD_HEIGHT}>
            <Defs>
              <SvgGradient id="cardBackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#2E043B" />
                <Stop offset="100%" stopColor="#0B0714" />
              </SvgGradient>
            </Defs>
            <Rect width={CARD_WIDTH} height={CARD_HEIGHT} rx={BORDER_RADIUS.lg} fill="url(#cardBackGrad)" />
          </Svg>

          <View style={styles.magStripe} />

          <View style={styles.signatureRow}>
            <View style={styles.signatureBar}>
              <Typography variant="caption" color={COLORS.black} style={styles.sigText}>
                AEON MEMBER
              </Typography>
            </View>
            <View style={styles.cvvBar}>
              <Typography variant="caption" color={COLORS.black} style={styles.cvvText}>
                CVV: •••
              </Typography>
            </View>
          </View>

          <View style={styles.backFooter}>
            <Typography variant="caption" color="rgba(255,255,255,0.4)" style={styles.legalText}>
              This card is issued by AEON Bank pursuant to license by Visa International. For
              customer support call +603-2710888.
            </Typography>
          </View>
        </Animated.View>

        <Animated.View style={[styles.freezeOverlay, freezeStyle]}>
          <Icon name="lock" color={COLORS.white} size={28} />
          <Typography variant="title" color={COLORS.white} style={styles.freezeTitle}>
            CARD TEMPORARILY FROZEN
          </Typography>
          <Typography variant="caption" color="rgba(255, 255, 255, 0.7)">
            Tap control below to unfreeze
          </Typography>
        </Animated.View>
      </Pressable>
    </View>
  );
};

export const DebitCard = memo(DebitCardInner);

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xl,
  },
  label: {
    marginBottom: SPACING.sm,
    paddingLeft: SPACING.xs,
    fontFamily: FONTS.bold,
  },
  pressable: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  front: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backfaceVisibility: 'hidden',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  back: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backfaceVisibility: 'hidden',
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    fontSize: 20,
    fontFamily: FONTS.bold,
  },
  chip: {
    width: 42,
    height: 30,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: '#E5C158',
    borderColor: '#C69E3D',
    borderWidth: 1.5,
    marginVertical: SPACING.xs,
  },
  number: {
    fontSize: 20,
    letterSpacing: 2,
    fontFamily: FONTS.bold,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  expiryColumn: {
    alignItems: 'flex-end',
  },
  microLabel: {
    fontSize: 9,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  value: {
    fontSize: 13,
    fontFamily: FONTS.semibold,
  },
  magStripe: {
    height: 40,
    backgroundColor: COLORS.black,
    width: '100%',
    marginTop: SPACING.xs,
  },
  signatureRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    marginVertical: SPACING.xs,
  },
  signatureBar: {
    flex: 2,
    height: 32,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    paddingLeft: SPACING.sm,
  },
  sigText: {
    fontSize: 10,
    fontStyle: 'italic',
    color: '#374151',
  },
  cvvBar: {
    flex: 1,
    height: 28,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.md,
  },
  cvvText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.black,
  },
  backFooter: {
    paddingHorizontal: SPACING.lg,
  },
  legalText: {
    fontSize: 7.5,
    lineHeight: 10,
    color: 'rgba(255,255,255,0.3)',
  },
  freezeOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: 'rgba(11, 7, 20, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  freezeTitle: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
    fontFamily: FONTS.bold,
  },
});
