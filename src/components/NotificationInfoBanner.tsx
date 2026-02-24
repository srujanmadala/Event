import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../theme';
import { NotificationService } from '../services/notificationService';

interface NotificationInfoBannerProps {
  style?: any;
}

export const NotificationInfoBanner: React.FC<NotificationInfoBannerProps> = ({ style }) => {
  const info = NotificationService.getAvailabilityInfo();

  // Don't show banner if notifications are available
  if (info.available) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.icon}>⚠️</Text>
      <View style={styles.content}>
        <Text style={styles.message}>{info.message}</Text>
        {info.suggestion && (
          <Text style={styles.suggestion}>{info.suggestion}</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFF3CD',
    borderColor: '#FFC107',
    borderWidth: 1,
    borderRadius: theme.spacing[2],
    padding: theme.spacing[3],
    marginHorizontal: theme.spacing[4],
    marginVertical: theme.spacing[2],
  },
  icon: {
    fontSize: 24,
    marginRight: theme.spacing[2],
  },
  content: {
    flex: 1,
  },
  message: {
    fontSize: 14,
    color: '#856404',
    fontWeight: '600',
    marginBottom: theme.spacing[1],
  },
  suggestion: {
    fontSize: 12,
    color: '#856404',
    opacity: 0.8,
  },
});

export default NotificationInfoBanner;
