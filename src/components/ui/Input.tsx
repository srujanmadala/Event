import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  variant?: 'default' | 'filled' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  containerStyle?: ViewStyle;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  onRightIconPress,
  variant = 'default',
  size = 'md',
  containerStyle,
  required = false,
  style,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const containerStyles = [
    styles.container,
    containerStyle,
  ];

  const inputContainerStyles = [
    styles.inputContainer,
    styles[variant],
    styles[size],
    isFocused && styles.focused,
    error && styles.error,
  ];

  const inputStyles = [
    styles.input,
    styles[`${size}Input`],
    leftIcon && styles.inputWithLeftIcon,
    rightIcon && styles.inputWithRightIcon,
    style,
  ];

  return (
    <View style={containerStyles}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}
      
      <View style={inputContainerStyles}>
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={20}
            color={error ? theme.colors.error[500] : theme.colors.gray[500]}
            style={styles.leftIcon}
          />
        )}
        
        <TextInput
          style={inputStyles}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor={theme.colors.gray[400]}
          {...props}
        />
        
        {rightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            style={styles.rightIcon}
            disabled={!onRightIconPress}
          >
            <Ionicons
              name={rightIcon}
              size={20}
              color={error ? theme.colors.error[500] : theme.colors.gray[500]}
            />
          </TouchableOpacity>
        )}
      </View>
      
      {(error || helperText) && (
        <Text style={[styles.helperText, error && styles.errorText]}>
          {error || helperText}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing[4],
  },
  
  label: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  required: {
    color: theme.colors.error[500],
  },
  
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
  },
  
  // Variants
  default: {
    backgroundColor: theme.colors.gray[50],
    borderColor: theme.colors.border.light,
  },
  filled: {
    backgroundColor: theme.colors.gray[100],
    borderColor: theme.colors.transparent,
  },
  outline: {
    backgroundColor: theme.colors.white,
    borderColor: theme.colors.border.medium,
  },
  
  // Sizes
  sm: {
    minHeight: 36,
    paddingHorizontal: theme.spacing[3],
  },
  md: {
    minHeight: 44,
    paddingHorizontal: theme.spacing[4],
  },
  lg: {
    minHeight: 52,
    paddingHorizontal: theme.spacing[5],
  },
  
  // States
  focused: {
    borderColor: theme.colors.primary[500],
    borderWidth: 2,
  },
  error: {
    borderColor: theme.colors.error[500],
    borderWidth: 2,
  },
  
  input: {
    flex: 1,
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
  },
  
  smInput: {
    fontSize: theme.typography.fontSize.sm,
  },
  mdInput: {
    fontSize: theme.typography.fontSize.base,
  },
  lgInput: {
    fontSize: theme.typography.fontSize.lg,
  },
  
  inputWithLeftIcon: {
    marginLeft: theme.spacing[2],
  },
  inputWithRightIcon: {
    marginRight: theme.spacing[2],
  },
  
  leftIcon: {
    marginLeft: theme.spacing[1],
  },
  rightIcon: {
    marginRight: theme.spacing[1],
    padding: theme.spacing[1],
  },
  
  helperText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  errorText: {
    color: theme.colors.error[500],
  },
});