import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { generateResponse, ChatSession, ChatMessage } from '../services/aiService';

interface ChatContextType {
  activeSessions: ChatSession[];
  currentSession: ChatSession | null;
  unreadCount: number;
  isLoading: boolean;
  createSession: (sessionType: string, eventId?: string) => Promise<ChatSession | null>;
  getSession: (sessionId: string) => Promise<ChatSession | null>;
  sendMessage: (sessionId: string, content: string) => Promise<void>;
  markAsRead: (sessionId: string) => void;
  refreshSessions: () => Promise<void>;
  openChat: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [activeSessions, setActiveSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      refreshSessions();
    }
  }, [user]);

  const refreshSessions = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      // For now, sessions are stored in memory only
      // Database persistence can be added later
      setUnreadCount(0);
    } catch (error) {
      console.error('Error refreshing chat sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createSession = async (sessionType: string, eventId?: string): Promise<ChatSession | null> => {
    if (!user) return null;

    try {
      setIsLoading(true);
      // Create session in memory (database persistence can be added later)
      const session: ChatSession = {
        id: Date.now().toString(),
        user_id: user.id,
        event_id: eventId,
        messages: [],
        context: {},
        session_type: sessionType as any,
        active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      setActiveSessions(prev => [session, ...prev]);
      setCurrentSession(session);
      return session;
    } catch (error) {
      console.error('Error creating chat session:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const getSession = async (sessionId: string): Promise<ChatSession | null> => {
    try {
      // Get session from memory
      const session = activeSessions.find(s => s.id === sessionId);
      if (session) {
        setCurrentSession(session);
        return session;
      }
      return null;
    } catch (error) {
      console.error('Error getting chat session:', error);
      return null;
    }
  };

  const sendMessage = async (sessionId: string, content: string): Promise<void> => {
    const session = activeSessions.find(s => s.id === sessionId);
    if (!session) return;

    try {
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content,
        timestamp: new Date().toISOString(),
      };

      const updatedMessages = [...session.messages, userMessage];
      
      // Update local state immediately
      setActiveSessions(prev => 
        prev.map(s => 
          s.id === sessionId 
            ? { ...s, messages: updatedMessages }
            : s
        )
      );

      // Generate AI response using Gemini API
      const aiResponse = await generateResponse(
        updatedMessages,
        {
          sessionType: session.session_type,
          eventId: session.event_id,
          conversationHistory: updatedMessages,
          userContext: session.context,
        },
        'chat'
      );

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse.message,
        timestamp: new Date().toISOString(),
        metadata: {
          actions: aiResponse.actions,
          suggestions: aiResponse.suggestions,
          confidence: aiResponse.confidence,
        }
      };

      const finalMessages = [...updatedMessages, aiMessage];

      // Update local state (database persistence can be added later)
      setActiveSessions(prev => 
        prev.map(s => 
          s.id === sessionId 
            ? { ...s, messages: finalMessages, updated_at: new Date().toISOString() }
            : s
        )
      );

      if (currentSession?.id === sessionId) {
        setCurrentSession(prev => prev ? { ...prev, messages: finalMessages } : null);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  };

  const markAsRead = (sessionId: string) => {
    // Mark session as read (implement read status in backend)
    setActiveSessions(prev => 
      prev.map(s => 
        s.id === sessionId 
          ? { ...s, /* add read status */ }
          : s
      )
    );
    
    // Recalculate unread count
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const openChat = () => {
    // Create a new general chat session if none exists
    if (activeSessions.length === 0) {
      createSession('general');
    }
  };

  const value: ChatContextType = {
    activeSessions,
    currentSession,
    unreadCount,
    isLoading,
    createSession,
    getSession,
    sendMessage,
    markAsRead,
    refreshSessions,
    openChat,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};