import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../theme';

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
  const [scaleAnim] = useState(new Animated.Value(1));
  const [pulseAnim] = useState(new Animated.Value(1));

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
    <View style={styles.container}>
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
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[theme.colors.primary[400], theme.colors.primary[600]]}
            style={styles.gradient}
          >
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
          </LinearGradient>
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

      {/* Tooltip */}
      <View style={styles.tooltip}>
        <Text style={styles.tooltipText}>AI Assistant</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: theme.spacing[20],
    right: theme.spacing[4],
    alignItems: 'center',
    zIndex: 1000,
  },
  
  pulseRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary[100],
    opacity: 0.3,
  },
  
  buttonContainer: {
    position: 'relative',
  },
  
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  
  sparkle: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: theme.colors.error[500],
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.white,
  },
  
  badgeText: {
    ...theme.typography.styles.caption,
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.bold,
    fontSize: 10,
  },
  
  tooltip: {
    position: 'absolute',
    top: 70,
    backgroundColor: theme.colors.gray[800],
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    opacity: 0, // Initially hidden, can be shown on long press
  },
  
  tooltipText: {
    ...theme.typography.styles.caption,
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.medium,
  },
});