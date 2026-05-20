export const COLORS = {
  primary: '#68217A',
  primaryLight: '#8C2E9A',
  secondary: '#BA27B5',
  accent: '#00F2FE',
  accentDark: '#4FACFE',

  bgGradient: ['#0B0714', '#160F25', '#08050D'] as const,
  cardGradient: ['rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0.02)'] as const,
  primaryGradient: ['#68217A', '#BA27B5'] as const,
  accentGradient: ['#00F2FE', '#4FACFE'] as const,
  inflowGradient: ['#34D399', '#059669'] as const,
  outflowGradient: ['#F87171', '#DC2626'] as const,

  background: '#0B0714',
  surface: 'rgba(255, 255, 255, 0.06)',
  surfaceBorder: 'rgba(255, 255, 255, 0.1)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.15)',

  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',

  white: '#FFFFFF',
  black: '#000000',
  textPrimary: '#FFFFFF',
  textSecondary: '#A09CAE',
  textTertiary: '#6F6A82',
};

export const FONTS = {
  regular: 'Sora-Regular',
  semibold: 'Sora-SemiBold',
  bold: 'Sora-Bold',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  round: 9999,
};

export const SHADOWS = {
  card: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  surface: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 3,
  },
  button: {
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

export const TYPOGRAPHY = {
  h1: {
    fontFamily: FONTS.bold,
    fontSize: 32,
    lineHeight: 40,
    color: COLORS.textPrimary,
  },
  h2: {
    fontFamily: FONTS.bold,
    fontSize: 24,
    lineHeight: 32,
    color: COLORS.textPrimary,
  },
  title: {
    fontFamily: FONTS.semibold,
    fontSize: 18,
    lineHeight: 26,
    color: COLORS.textPrimary,
  },
  body: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  bodyBold: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textPrimary,
  },
  caption: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textTertiary,
  },
  amount: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
    color: COLORS.textPrimary,
  },
};
