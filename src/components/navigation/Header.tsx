import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../ui';
import { theme } from '../../theme';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  showProfile?: boolean;
  onProfilePress?: () => void;
  rightAction?: React.ReactNode;
  variant?: 'default' | 'transparent' | 'gradient';
  userName?: string;
  userAvatar?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  showProfile = false,
  onProfilePress,
  rightAction,
  variant = 'default',
  userName,
  userAvatar,
}) => {
  const insets = useSafeAreaInsets();

  const containerStyle = [
    styles.container,
    { paddingTop: insets.top + theme.spacing[2] },
    styles[variant],
  ];

  return (
    <>
      <StatusBar
        barStyle={variant === 'gradient' ? 'light-content' : 'dark-content'}
        backgroundColor={variant === 'gradient' ? theme.colors.primary[500] : theme.colors.white}
      />
      <View style={containerStyle}>
        <View style={styles.content}>
          <View style={styles.left}>
            {showBack && (
              <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
                <Ionicons
                  name="arrow-back"
                  size={24}
                  color={variant === 'gradient' ? theme.colors.white : theme.colors.text.primary}
                />
              </TouchableOpacity>
            )}
            
            <View style={styles.titleContainer}>
              {title && (
                <Text
                  style={[
                    styles.title,
                    variant === 'gradient' && styles.titleLight,
                  ]}
                  numberOfLines={1}
                >
                  {title}
                </Text>
              )}
              {subtitle && (
                <Text
                  style={[
                    styles.subtitle,
                    variant === 'gradient' && styles.subtitleLight,
                  ]}
                  numberOfLines={1}
                >
                  {subtitle}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.right}>
            {rightAction}
            {showProfile && (
              <TouchableOpacity onPress={onProfilePress} style={styles.profileButton}>
                <Avatar
                  source={userAvatar ? { uri: userAvatar } : undefined}
                  name={userName}
                  size="sm"
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[3],
  },
  
  default: {
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  
  transparent: {
    backgroundColor: theme.colors.transparent,
  },
  
  gradient: {
    backgroundColor: theme.colors.primary[500],
  },
  
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  backButton: {
    marginRight: theme.spacing[3],
    padding: theme.spacing[1],
  },
  
  titleContainer: {
    flex: 1,
  },
  
  title: {
    ...theme.typography.styles.h5,
    color: theme.colors.text.primary,
  },
  
  titleLight: {
    color: theme.colors.white,
  },
  
  subtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  subtitleLight: {
    color: theme.colors.primary[100],
  },
  
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  
  profileButton: {
    padding: theme.spacing[1],
  },
});