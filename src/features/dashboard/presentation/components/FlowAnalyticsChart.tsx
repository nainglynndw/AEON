import React, { memo, useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { GlassCard } from '../../../../core/components/GlassCard';
import { Typography } from '../../../../core/components/Typography';
import { COLORS, FONTS, SPACING } from '../../../../core/theme/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - SPACING.md * 4;
const CHART_HEIGHT = 120;

interface FlowAnalyticsChartProps {
  income: number;
  expense: number;
}

const FlowAnalyticsChartInner: React.FC<FlowAnalyticsChartProps> = ({ income, expense }) => {
  const { incPercent, expPercent } = useMemo(() => {
    const total = income + expense || 1;
    return {
      incPercent: (income / total) * 100,
      expPercent: (expense / total) * 100,
    };
  }, [income, expense]);

  return (
    <GlassCard style={styles.card}>
      <View style={styles.header}>
        <Typography variant="title">Flow Analytics</Typography>
        <Typography variant="caption" color={COLORS.textSecondary}>
          This Month
        </Typography>
      </View>

      <View style={styles.svgWrap}>
        <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
          <Defs>
            <SvgGradient id="chartGradInc" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor={COLORS.success} stopOpacity="0.2" />
              <Stop offset="100%" stopColor={COLORS.success} stopOpacity="0.0" />
            </SvgGradient>
            <SvgGradient id="chartGradExp" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor={COLORS.error} stopOpacity="0.2" />
              <Stop offset="100%" stopColor={COLORS.error} stopOpacity="0.0" />
            </SvgGradient>
          </Defs>

          <Path d={`M0 ${CHART_HEIGHT * 0.25} L${CHART_WIDTH} ${CHART_HEIGHT * 0.25}`} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          <Path d={`M0 ${CHART_HEIGHT * 0.5} L${CHART_WIDTH} ${CHART_HEIGHT * 0.5}`} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          <Path d={`M0 ${CHART_HEIGHT * 0.75} L${CHART_WIDTH} ${CHART_HEIGHT * 0.75}`} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

          <Path
            d={`M 0 ${CHART_HEIGHT * 0.8} Q ${CHART_WIDTH * 0.3} ${CHART_HEIGHT * 0.2} ${CHART_WIDTH * 0.6} ${CHART_HEIGHT * 0.55} T ${CHART_WIDTH} ${CHART_HEIGHT * 0.3}`}
            fill="none"
            stroke={COLORS.success}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <Path
            d={`M 0 ${CHART_HEIGHT * 0.8} Q ${CHART_WIDTH * 0.3} ${CHART_HEIGHT * 0.2} ${CHART_WIDTH * 0.6} ${CHART_HEIGHT * 0.55} T ${CHART_WIDTH} ${CHART_HEIGHT * 0.3} L ${CHART_WIDTH} ${CHART_HEIGHT} L 0 ${CHART_HEIGHT} Z`}
            fill="url(#chartGradInc)"
          />

          <Path
            d={`M 0 ${CHART_HEIGHT * 0.9} Q ${CHART_WIDTH * 0.2} ${CHART_HEIGHT * 0.7} ${CHART_WIDTH * 0.5} ${CHART_HEIGHT * 0.4} T ${CHART_WIDTH} ${CHART_HEIGHT * 0.65}`}
            fill="none"
            stroke={COLORS.error}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <Path
            d={`M 0 ${CHART_HEIGHT * 0.9} Q ${CHART_WIDTH * 0.2} ${CHART_HEIGHT * 0.7} ${CHART_WIDTH * 0.5} ${CHART_HEIGHT * 0.4} T ${CHART_WIDTH} ${CHART_HEIGHT * 0.65} L ${CHART_WIDTH} ${CHART_HEIGHT} L 0 ${CHART_HEIGHT} Z`}
            fill="url(#chartGradExp)"
          />
        </Svg>
      </View>

      <View style={styles.legend}>
        <Typography variant="caption" color={COLORS.success} style={styles.legendBold}>
          {incPercent.toFixed(0)}% Inflow
        </Typography>
        <Typography variant="caption" color={COLORS.error} style={styles.legendBold}>
          {expPercent.toFixed(0)}% Outflow
        </Typography>
      </View>
    </GlassCard>
  );
};

export const FlowAnalyticsChart = memo(FlowAnalyticsChartInner);

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  svgWrap: {
    alignItems: 'center',
    marginVertical: SPACING.xs,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.sm,
  },
  legendBold: {
    fontFamily: FONTS.bold,
  },
});
