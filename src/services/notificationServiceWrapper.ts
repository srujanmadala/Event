import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Notification Service Wrapper
 * 
 * This wrapper handles the SDK 53 limitation where expo-notifications
 * was removed from Expo Go. It provides:
 * 1. Conditional import of expo-notifications
 * 2. Fallback mock implementation for Expo Go
 * 3. Full functionality for development builds and production
 */

// Check if we're running in Expo Go
const isExpoGo = Constants.appOwnership === 'expo';

// Only import expo-notifications if not in Expo Go
let Notifications: any = null;
if (!isExpoGo) {
  try {
    Notifications = require('expo-notifications');
  } catch (error) {
    console.warn('expo-notifications not available:', error);
  }
}

/**
 * Mock Notifications API for Expo Go development
 * Provides same interface but logs instead of using native features
 */
const MockNotifications = {
  setNotificationHandler: async (handler: any) => {
    console.log('[Mock Notifications] Handler set:', handler);
  },
  requestPermissionsAsync: async () => {
    console.log('[Mock Notifications] Permission requested (mock granted)');
    return { status: 'granted' };
  },
  scheduleNotificationAsync: async (content: any, trigger: any) => {
    console.log('[Mock Notifications] Scheduled:', { content, trigger });
    return `mock-notification-${Date.now()}`;
  },
  cancelScheduledNotificationAsync: async (identifier: string) => {
    console.log('[Mock Notifications] Cancelled:', identifier);
  },
  cancelAllScheduledNotificationsAsync: async () => {
    console.log('[Mock Notifications] All notifications cancelled');
  },
  getAllScheduledNotificationsAsync: async () => {
    console.log('[Mock Notifications] Getting all scheduled notifications');
    return [];
  },
  dismissAllNotificationsAsync: async () => {
    console.log('[Mock Notifications] All notifications dismissed');
  },
  getPresentedNotificationsAsync: async () => {
    console.log('[Mock Notifications] Getting presented notifications');
    return [];
  },
  addNotificationReceivedListener: (listener: any) => {
    console.log('[Mock Notifications] Received listener added');
    return { remove: () => console.log('[Mock Notifications] Listener removed') };
  },
  addNotificationResponseReceivedListener: (listener: any) => {
    console.log('[Mock Notifications] Response listener added');
    return { remove: () => console.log('[Mock Notifications] Listener removed') };
  },
  AndroidImportance: {
    MAX: 5,
    HIGH: 4,
    DEFAULT: 3,
    LOW: 2,
    MIN: 1,
  },
};

// Export the appropriate implementation
export const NotificationsAPI = Notifications || MockNotifications;

// Export helper to check if native notifications are available
export const hasNativeNotifications = !isExpoGo && Notifications !== null;

// Export info message for UI
export const getNotificationInfo = () => {
  if (isExpoGo) {
    return {
      available: false,
      message: '⚠️ Push notifications require a development build. They are not available in Expo Go.',
      suggestion: 'Run "eas build --profile development" to create a development build with notification support.',
    };
  }
  if (!Notifications) {
    return {
      available: false,
      message: '⚠️ expo-notifications package not found.',
      suggestion: 'Install with: npm install expo-notifications',
    };
  }
  return {
    available: true,
    message: '✅ Push notifications are available.',
    suggestion: null,
  };
};

export default NotificationsAPI;
