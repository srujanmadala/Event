import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Card, Badge, Button } from '../ui';
import { theme } from '../../theme';
import { ChatMessage, ChatAction } from '../../services/aiService';

interface ChatBubbleProps {
  message: ChatMessage;
  onActionPress?: (action: ChatAction) => void;
  isTyping?: boolean;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  onActionPress,
  isTyping = false,
}) => {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const renderTypingIndicator = () => (
    <View style={styles.typingContainer}>
      <View style={styles.typingDot} />
      <View style={[styles.typingDot, styles.typingDotDelay1]} />
      <View style={[styles.typingDot, styles.typingDotDelay2]} />
    </View>
  );

  const renderActions = () => {
    if (!message.metadata?.actions || message.metadata.actions.length === 0) {
      return null;
    }

    return (
      <View style={styles.actionsContainer}>
        <Text style={styles.actionsTitle}>Quick Actions:</Text>
        <View style={styles.actionButtons}>
          {message.metadata.actions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionButton}
              onPress={() => onActionPress?.(action)}
              activeOpacity={0.7}
            >
              {action.icon && (
                <Ionicons
                  name={action.icon as any}
                  size={16}
                  color={theme.colors.primary[500]}
                />
              )}
              <Text style={styles.actionButtonText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderSuggestions = () => {
    if (!message.metadata?.suggestions || message.metadata.suggestions.length === 0) {
      return null;
    }

    return (
      <View style={styles.suggestionsContainer}>
        <Text style={styles.suggestionsTitle}>Suggestions:</Text>
        <View style={styles.suggestionsList}>
          {message.metadata.suggestions.map((suggestion, index) => (
            <Badge key={index} variant="primary" size="sm" style={styles.suggestionBadge}>
              {suggestion}
            </Badge>
          ))}
        </View>
      </View>
    );
  };

  if (isSystem) {
    return (
      <View style={styles.systemContainer}>
        <View style={styles.systemBubble}>
          <Ionicons name="information-circle" size={16} color={theme.colors.gray[500]} />
          <Text style={styles.systemText}>{message.content}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, isUser && styles.userContainer]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        {!isUser && (
          <View style={styles.aiHeader}>
            <View style={styles.aiAvatar}>
              <Ionicons name="sparkles" size={16} color={theme.colors.white} />
            </View>
            <Text style={styles.aiName}>AI Assistant</Text>
            {message.metadata?.confidence && (
              <Badge variant="success" size="sm">
                {Math.round(message.metadata.confidence * 100)}%
              </Badge>
            )}
          </View>
        )}

        {isTyping ? (
          renderTypingIndicator()
        ) : (
          <>
            <Text style={[styles.messageText, isUser && styles.userMessageText]}>
              {message.content}
            </Text>
            
            {!isUser && renderActions()}
            {!isUser && renderSuggestions()}
          </>
        )}

        <Text style={[styles.timestamp, isUser && styles.userTimestamp]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
  },
  
  userContainer: {
    alignItems: 'flex-end',
  },
  
  bubble: {
    maxWidth: '80%',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[3],
  },
  
  userBubble: {
    backgroundColor: theme.colors.primary[500],
    borderBottomRightRadius: theme.borderRadius.sm,
  },
  
  aiBubble: {
    backgroundColor: theme.colors.white,
    borderBottomLeftRadius: theme.borderRadius.sm,
    ...theme.shadows.sm,
  },
  
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing[2],
    gap: theme.spacing[2],
  },
  
  aiAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  aiName: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.medium,
    flex: 1,
  },
  
  messageText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    lineHeight: 22,
  },
  
  userMessageText: {
    color: theme.colors.white,
  },
  
  timestamp: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[2],
    textAlign: 'right',
  },
  
  userTimestamp: {
    color: theme.colors.primary[100],
  },
  
  actionsContainer: {
    marginTop: theme.spacing[3],
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  
  actionsTitle: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[2],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
  },
  
  actionButtonText: {
    ...theme.typography.styles.caption,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  suggestionsContainer: {
    marginTop: theme.spacing[3],
  },
  
  suggestionsTitle: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[2],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  suggestionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[1],
  },
  
  suggestionBadge: {
    marginBottom: theme.spacing[1],
  },
  
  systemContainer: {
    alignItems: 'center',
    marginVertical: theme.spacing[3],
  },
  
  systemBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    backgroundColor: theme.colors.gray[100],
    borderRadius: theme.borderRadius.full,
  },
  
  systemText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    paddingVertical: theme.spacing[2],
  },
  
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary[300],
    // Animation would be added with Animated API
  },
  
  typingDotDelay1: {
    // Animation delay
  },
  
  typingDotDelay2: {
    // Animation delay
  },
});