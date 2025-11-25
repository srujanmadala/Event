import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

interface AvatarProps {
  source?: { uri: string } | number;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'circular' | 'rounded' | 'square';
  backgroundColor?: string;
  textColor?: string;
  style?: ViewStyle;
  showBadge?: boolean;
  badgeColor?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  source,
  name,
  size = 'md',
  variant = 'circular',
  backgroundColor,
  textColor,
  style,
  showBadge = false,
  badgeColor = theme.colors.success[500],
}) => {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const avatarStyle = [
    styles.base,
    styles[size],
    styles[variant],
    !source && {
      backgroundColor: backgroundColor || theme.colors.primary[500],
    },
    style,
  ];

  const textStyle = [
    styles.text,
    styles[`${size}Text`],
    {
      color: textColor || theme.colors.white,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={avatarStyle}>
        {source ? (
          <Image source={source} style={styles.image} />
        ) : name ? (
          <Text style={textStyle}>{getInitials(name)}</Text>
        ) : (
          <Ionicons
            name="person"
            size={styles[size].width * 0.5}
            color={textColor || theme.colors.white}
          />
        )}
      </View>
      
      {showBadge && (
        <View style={[styles.badge, { backgroundColor: badgeColor }]} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  
  // Sizes
  xs: {
    width: 24,
    height: 24,
  },
  sm: {
    width: 32,
    height: 32,
  },
  md: {
    width: 40,
    height: 40,
  },
  lg: {
    width: 48,
    height: 48,
  },
  xl: {
    width: 64,
    height: 64,
  },
  '2xl': {
    width: 80,
    height: 80,
  },
  
  // Variants
  circular: {
    borderRadius: 9999,
  },
  rounded: {
    borderRadius: theme.borderRadius.md,
  },
  square: {
    borderRadius: 0,
  },
  
  image: {
    width: '100%',
    height: '100%',
  },
  
  text: {
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  // Text sizes
  xsText: {
    fontSize: 10,
  },
  smText: {
    fontSize: 12,
  },
  mdText: {
    fontSize: 14,
  },
  lgText: {
    fontSize: 16,
  },
  xlText: {
    fontSize: 20,
  },
  '2xlText': {
    fontSize: 24,
  },
  
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.colors.white,
  },
});