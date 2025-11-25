import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  onVoicePress?: () => void;
  placeholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onVoicePress,
  placeholder = "Ask me anything about your event...",
  disabled = false,
  isLoading = false,
}) => {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim() && !disabled && !isLoading) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const canSend = message.trim().length > 0 && !disabled && !isLoading;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            value={message}
            onChangeText={setMessage}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.gray[400]}
            multiline
            maxLength={500}
            editable={!disabled && !isLoading}
            onSubmitEditing={handleSend}
            blurOnSubmit={false}
          />
          
          {onVoicePress && (
            <TouchableOpacity
              style={styles.voiceButton}
              onPress={onVoicePress}
              disabled={disabled || isLoading}
              activeOpacity={0.7}
            >
              <Ionicons
                name="mic"
                size={20}
                color={disabled ? theme.colors.gray[400] : theme.colors.primary[500]}
              />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.sendButton,
            canSend && styles.sendButtonActive,
            isLoading && styles.sendButtonLoading,
          ]}
          onPress={handleSend}
          disabled={!canSend}
          activeOpacity={0.7}
        >
          {isLoading ? (
            <Ionicons
              name="hourglass"
              size={20}
              color={theme.colors.white}
            />
          ) : (
            <Ionicons
              name="send"
              size={20}
              color={canSend ? theme.colors.white : theme.colors.gray[400]}
            />
          )}
        </TouchableOpacity>
      </View>

      {/* Quick suggestion buttons */}
      <View style={styles.quickSuggestions}>
        <TouchableOpacity
          style={styles.suggestionButton}
          onPress={() => onSendMessage("Help me plan a new event")}
          disabled={disabled || isLoading}
        >
          <Ionicons name="add-circle-outline" size={16} color={theme.colors.primary[500]} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.suggestionButton}
          onPress={() => onSendMessage("Find vendors for my event")}
          disabled={disabled || isLoading}
        >
          <Ionicons name="search-outline" size={16} color={theme.colors.primary[500]} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.suggestionButton}
          onPress={() => onSendMessage("Help with budget planning")}
          disabled={disabled || isLoading}
        >
          <Ionicons name="wallet-outline" size={16} color={theme.colors.primary[500]} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.suggestionButton}
          onPress={() => onSendMessage("Show me event planning tips")}
          disabled={disabled || isLoading}
        >
          <Ionicons name="bulb-outline" size={16} color={theme.colors.primary[500]} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[3],
    paddingBottom: theme.spacing[2],
  },
  
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.spacing[2],
  },
  
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: theme.colors.gray[50],
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    minHeight: 44,
    maxHeight: 120,
  },
  
  textInput: {
    flex: 1,
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    textAlignVertical: 'center',
    paddingVertical: Platform.OS === 'ios' ? theme.spacing[2] : 0,
  },
  
  voiceButton: {
    padding: theme.spacing[1],
    marginLeft: theme.spacing[2],
  },
  
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  sendButtonActive: {
    backgroundColor: theme.colors.primary[500],
  },
  
  sendButtonLoading: {
    backgroundColor: theme.colors.primary[400],
  },
  
  quickSuggestions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: theme.spacing[3],
    paddingHorizontal: theme.spacing[2],
  },
  
  suggestionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
  },
});