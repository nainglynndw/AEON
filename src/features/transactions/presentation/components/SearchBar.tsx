import React, { memo } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Icon } from '../../../../core/components/Icon';
import { BORDER_RADIUS, COLORS, FONTS, SPACING } from '../../../../core/theme/theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

const SearchBarInner: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search transactions...',
}) => (
  <View style={styles.section}>
    <View style={styles.bar}>
      <Icon name="search" color={COLORS.textSecondary} size={18} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textTertiary}
        style={styles.input}
        autoCorrect={false}
        autoCapitalize="none"
        accessibilityLabel="Search transactions"
      />
    </View>
  </View>
);

export const SearchBar = memo(SearchBarInner);

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 46,
  },
  input: {
    flex: 1,
    marginLeft: SPACING.sm,
    color: COLORS.white,
    fontFamily: FONTS.regular,
    fontSize: 14,
  },
});
