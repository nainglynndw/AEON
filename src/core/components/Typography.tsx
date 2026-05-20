import React, { memo } from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { TYPOGRAPHY } from '../theme/theme';

interface TypographyProps extends TextProps {
  variant?: keyof typeof TYPOGRAPHY;
  color?: string;
  align?: 'left' | 'center' | 'right';
  children?: React.ReactNode;
}

const TypographyInner: React.FC<TypographyProps> = ({
  variant = 'body',
  color,
  align = 'left',
  style,
  children,
  ...props
}) => {
  const baseStyle = TYPOGRAPHY[variant];
  return (
    <Text
      style={[
        styles.text,
        baseStyle,
        color ? { color } : null,
        align ? { textAlign: align } : null,
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};

export const Typography = memo(TypographyInner);

const styles = StyleSheet.create({
  text: {
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
