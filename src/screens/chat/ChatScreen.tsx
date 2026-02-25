import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useAuth } from '../../contexts/AuthContext';
import { useChatContext } from '../../contexts/ChatContext';
import { Header } from '../../components/navigation/Header';
import { ChatBubble } from '../../components/chat/ChatBubble';
import { ChatInput } from '../../components/chat/ChatInput';
import { ChatMessage, ChatAction, ChatSession } from '../../services/aiService';
import { IntegratedMLAssistant } from '../../services/ml/integratedMLAssistant';
import { theme } from '../../theme';

interface ChatScreenProps {
  eventId?: string;
  sessionType?: 'general' | 'event_planning' | 'vendor_search' | 'budget_planning';
}

const ChatScreen: React.FC<ChatScreenProps> = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { events } = useSelector((state: RootState) => state.events);
  const { createSession, currentSession } = useChatContext();
  
  const { eventId, sessionType = 'general' } = (route.params as ChatScreenProps) || {};
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    initializeChat();
  }, [user, eventId, sessionType]);

  useEffect(() => {
    if (currentSession) {
      setMessages(currentSession.messages);
    }
  }, [currentSession]);

  const initializeChat = async () => {
    if (!user) return;

    try {
      // Create or get existing chat session using ChatContext
      const session = await createSession(sessionType, eventId);
      if (session) {
        // Add welcome message if no messages exist
        if (!session.messages || session.messages.length === 0) {
          await addWelcomeMessage(session);
        }
      }
    } catch (error) {
      console.error('Error initializing chat:', error);
      // Don't show alert, just log the error
    }
  };

  const addWelcomeMessage = async (session: ChatSession) => {
    const welcomeMessages = {
      general: "Hi! I'm your AI event planning assistant. I'm here to help you create amazing events, find the perfect vendors, manage your budget, and handle all the details. What would you like to work on today?",
      event_planning: eventId 
        ? `Let's work on your event! I can help you plan every detail, from choosing vendors to creating timelines. What aspect would you like to focus on?`
        : "I'm excited to help you plan a new event! Let's start by gathering some basic information. What type of event are you planning?",
      vendor_search: "I'll help you find the perfect vendors for your event! Tell me about your event type, budget, and location, and I'll recommend the best options.",
      budget_planning: "Let's create a smart budget plan for your event! I'll help you allocate funds across different categories and find ways to maximize your budget."
    };

    const welcomeMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'assistant',
      content: welcomeMessages[sessionType],
      timestamp: new Date().toISOString(),
      metadata: {
        suggestions: ['Create Event', 'Find Vendors', 'Budget Help', 'Gift Ideas']
      }
    };

    setMessages([welcomeMessage]);
  };

  const handleSendMessage = async (content: string) => {
    if (!user || isLoading) return;

    // Create session if it doesn't exist
    if (!currentSession) {
      await initializeChat();
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setIsTyping(true);

    try {
      // Get current event context if available
      const currentEvent = eventId ? events.find(e => e.id === eventId) : null;

      // Process message through full ML pipeline
      const mlResponse = await IntegratedMLAssistant.processMessage(
        user.id,
        content,
        updatedMessages
      );

      setIsTyping(false);

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: mlResponse.message,
        timestamp: new Date().toISOString(),
        metadata: {
          actions: mlResponse.actions,
          suggestions: mlResponse.suggestions,
          mlInsights: mlResponse.mlInsights,
        }
      };

      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);

      // Handle ML actions (navigation, etc.)
      if (mlResponse.actions && mlResponse.actions.length > 0) {
        mlResponse.actions.forEach((action: any) => {
          switch (action.type) {
            case 'show_gifts':
              (navigation as any).navigate('PersonalizedGift');
              break;
            case 'add_reminder':
              (navigation as any).navigate('AddOccasion');
              break;
            case 'set_budget':
              (navigation as any).navigate('BudgetPlanning', { eventId });
              break;
            case 'search_vendor':
              (navigation as any).navigate('Vendors', { category: action.params?.category });
              break;
            case 'create_event':
              (navigation as any).navigate('CreateEvent', { from: 'chat' });
              break;
          }
        });
      }

      // Auto-scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
      // Don't show alert, just log error
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionPress = (action: ChatAction) => {
    switch (action.type) {
      case 'create_event':
        (navigation as any).navigate('CreateEvent');
        break;
      case 'find_vendors':
        (navigation as any).navigate('Vendors', { category: action.data?.category });
        break;
      case 'view_event':
        if (action.data?.eventId) {
          (navigation as any).navigate('EventDetail', { eventId: action.data.eventId });
        }
        break;
      case 'set_budget':
        // Navigate to budget planning screen
        handleSendMessage("Let's work on your budget planning. What's your total budget for this event?");
        break;
      default:
        // Handle other actions or send as message
        handleSendMessage(`I'd like to ${action.label.toLowerCase()}`);
    }
  };

  const handleVoicePress = () => {
    // Implement voice input functionality
    Alert.alert('Voice Input', 'Voice input feature coming soon!');
  };

  const renderMessage = ({ item, index }: { item: ChatMessage; index: number }) => (
    <ChatBubble
      message={item}
      onActionPress={handleActionPress}
      isTyping={isTyping && index === messages.length - 1 && item.role === 'assistant'}
    />
  );

  const getHeaderTitle = () => {
    switch (sessionType) {
      case 'event_planning':
        return eventId ? 'Event Planning Assistant' : 'New Event Planning';
      case 'vendor_search':
        return 'Vendor Discovery';
      case 'budget_planning':
        return 'Budget Planning';
      default:
        return 'AI Assistant';
    }
  };

  const getHeaderSubtitle = () => {
    if (eventId) {
      const event = events.find(e => e.id === eventId);
      return event ? `Planning: ${event.title}` : 'Event Planning';
    }
    return 'Your personal event planning assistant';
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <Header
        title={getHeaderTitle()}
        subtitle={getHeaderSubtitle()}
        showBack
        onBackPress={() => navigation.goBack()}
        rightAction={
          <View style={styles.headerActions}>
            {/* Add header actions like clear chat, settings, etc. */}
          </View>
        }
      />

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }}
      />

      <ChatInput
        onSendMessage={handleSendMessage}
        onVoicePress={handleVoicePress}
        disabled={false}
        isLoading={isLoading}
        placeholder={
          sessionType === 'event_planning' 
            ? "Ask about your event planning..."
            : sessionType === 'vendor_search'
            ? "Ask about finding vendors..."
            : sessionType === 'budget_planning'
            ? "Ask about budget planning..."
            : "Ask me anything about event planning..."
        }
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  
  headerActions: {
    flexDirection: 'row',
    gap: theme.spacing[2],
  },
  
  messagesList: {
    flex: 1,
  },
  
  messagesContent: {
    paddingVertical: theme.spacing[4],
    flexGrow: 1,
  },
});

export default ChatScreen;