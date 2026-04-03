import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Text,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 60;
const BUTTON_SIZE = 56;
const BUTTON_MARGIN = 16;

interface FloatingChatButtonProps {
  onPress?: () => void;
  eventId?: string;
  sessionType?: 'general' | 'event_planning' | 'vendor_search' | 'budget_planning';
  showBadge?: boolean;
  badgeCount?: number;
}

export const FloatingChatButton: React.FC<FloatingChatButtonProps> = ({
  onPress,
  eventId,
  sessionType = 'general',
  showBadge = false,
  badgeCount = 0,
}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [scaleAnim] = useState(new Animated.Value(1));
  const [pulseAnim] = useState(new Animated.Value(1));
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipOpacity = useRef(new Animated.Value(0)).current;

  // Calculate safe bottom position (above tab bar + safe area)
  const bottomPosition = TAB_BAR_HEIGHT + Math.max(insets.bottom, 10) + BUTTON_MARGIN;

  useEffect(() => {
    // Subtle pulse animation
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  // Show tooltip on first render for 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(tooltipOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      
      setTimeout(() => {
        Animated.timing(tooltipOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }, 3000);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleLongPress = () => {
    setShowTooltip(true);
    Animated.timing(tooltipOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (showTooltip) {
      Animated.timing(tooltipOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => setShowTooltip(false));
    }
  };

  const handlePress = () => {
    // Scale animation on press
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    if (onPress) {
      onPress();
    } else {
      // Navigate to chat screen
      (navigation as any).navigate('Chat', {
        eventId,
        sessionType,
      });
    }
  };

  return (
    <View style={[styles.container, { bottom: bottomPosition }]}>
      {/* Pulse ring */}
      <Animated.View
        style={[
          styles.pulseRing,
          {
            transform: [{ scale: pulseAnim }],
          },
        ]}
      />
      
      {/* Main button */}
      <Animated.View
        style={[
          styles.buttonContainer,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.button}
          onPress={handlePress}
          onLongPress={handleLongPress}
          onPressOut={handlePressOut}
          activeOpacity={0.8}
          delayLongPress={300}
        >
          <View style={styles.buttonInner}>
            <Ionicons
              name="chatbubble"
              size={24}
              color={theme.colors.white}
            />
            
            {/* Sparkle effect */}
            <View style={styles.sparkle}>
              <Ionicons
                name="sparkles"
                size={12}
                color={theme.colors.secondary[300]}
              />
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* Badge */}
      {showBadge && badgeCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {badgeCount > 99 ? '99+' : badgeCount.toString()}
          </Text>
        </View>
      )}

      {/* Tooltip - now positioned above the button */}
      <Animated.View style={[styles.tooltip, { opacity: tooltipOpacity }]}>
        <View style={styles.tooltipArrow} />
        <Text style={styles.tooltipText}>AI Assistant</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: BUTTON_MARGIN,
    alignItems: 'center',
    zIndex: 1000,
    elevation: Platform.OS === 'android' ? 10 : 0,
  },
  
  pulseRing: {
    position: 'absolute',
    width: BUTTON_SIZE + 24,
    height: BUTTON_SIZE + 24,
    borderRadius: (BUTTON_SIZE + 24) / 2,
    backgroundColor: theme.colors.primary[100],
    opacity: 0.3,
  },
  
  buttonContainer: {
    position: 'relative',
  },
  
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    overflow: 'hidden',
    ...theme.shadows.lg,
    // Enhanced shadow for better visibility
    shadowColor: theme.colors.primary[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  
  buttonInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: theme.colors.primary[500],
  },
  
  sparkle: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: theme.colors.error[500],
    borderRadius: 12,
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.white,
    ...theme.shadows.sm,
  },
  
  badgeText: {
    ...theme.typography.styles.caption,
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.bold,
    fontSize: 10,
    paddingHorizontal: 4,
  },
  
  tooltip: {
    position: 'absolute',
    bottom: BUTTON_SIZE + 12,
    backgroundColor: theme.colors.gray[800],
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.md,
  },
  
  tooltipArrow: {
    position: 'absolute',
    bottom: -6,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: theme.colors.gray[800],
  },
  
  tooltipText: {
    ...theme.typography.styles.caption,
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.medium,
  },
});