import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { theme } from '../../theme';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  style,
  textStyle,
}) => {
  const badgeStyle = [
    styles.base,
    styles[variant],
    styles[size],
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`${variant}Text`],
    styles[`${size}Text`],
    textStyle,
  ];

  return (
    <View style={badgeStyle}>
      <Text style={textStyles}>{children}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing[2],
  },
  
  // Variants
  default: {
    backgroundColor: theme.colors.gray[100],
  },
  primary: {
    backgroundColor: theme.colors.primary[100],
  },
  secondary: {
    backgroundColor: theme.colors.secondary[100],
  },
  success: {
    backgroundColor: theme.colors.success[100],
  },
  warning: {
    backgroundColor: theme.colors.warning[100],
  },
  error: {
    backgroundColor: theme.colors.error[100],
  },
  
  // Sizes
  sm: {
    minHeight: 20,
    paddingVertical: theme.spacing[1],
  },
  md: {
    minHeight: 24,
    paddingVertical: theme.spacing[1],
  },
  lg: {
    minHeight: 28,
    paddingVertical: theme.spacing[2],
  },
  
  text: {
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  // Text colors
  defaultText: {
    color: theme.colors.gray[700],
  },
  primaryText: {
    color: theme.colors.primary[700],
  },
  secondaryText: {
    color: theme.colors.secondary[700],
  },
  successText: {
    color: theme.colors.success[700],
  },
  warningText: {
    color: theme.colors.warning[700],
  },
  errorText: {
    color: theme.colors.error[700],
  },
  
  // Text sizes
  smText: {
    fontSize: theme.typography.fontSize.xs,
  },
  mdText: {
    fontSize: theme.typography.fontSize.sm,
  },
  lgText: {
    fontSize: theme.typography.fontSize.base,
  },
});