import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Typography } from '../../../../core/components/Typography';
import { Icon } from '../../../../core/components/Icon';
import { BORDER_RADIUS, COLORS, SPACING } from '../../../../core/theme/theme';

interface DashboardHeaderProps {
  fullName: string;
  onLogout: () => void;
}

const DashboardHeaderInner: React.FC<DashboardHeaderProps> = ({ fullName, onLogout }) => (
  <View style={styles.headerRow}>
    <View>
      <Typography variant="body" color={COLORS.textSecondary}>
        Welcome back,
      </Typography>
      <Typography variant="title">{fullName}</Typography>
    </View>
    <Pressable
      onPress={onLogout}
      style={styles.iconButton}
      accessibilityRole="button"
      accessibilityLabel="Sign out"
    >
      <Icon name="logout" color={COLORS.textSecondary} size={20} />
    </Pressable>
  </View>
);

export const DashboardHeader = memo(DashboardHeaderInner);

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.xs,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
