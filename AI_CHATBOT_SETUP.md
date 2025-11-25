# AI Chatbot System Setup Guide

This guide will help you set up the AI-powered chatbot system for your Event Planning App.

## Overview

The AI chatbot system provides intelligent assistance for:
- **Event Planning**: Help users create and manage events
- **Vendor Discovery**: Recommend vendors based on event requirements
- **Budget Planning**: Provide budget allocation advice
- **General Assistance**: Answer questions and provide guidance

## Prerequisites

- OpenAI API account and API key
- Supabase database with chat_sessions table
- React Native app with navigation setup

## Step 1: OpenAI API Setup

### 1.1 Create OpenAI Account
1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key

### 1.2 Configure Environment Variables
Add your OpenAI API key to your `.env` file:

```env
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-openai-api-key-here
```

**Important**: Keep your API key secure and never commit it to version control.

## Step 2: Database Setup

The chatbot uses the `chat_sessions` table that should already be created. If not, run this SQL:

```sql
CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    messages JSONB DEFAULT '[]',
    context JSONB DEFAULT '{}',
    session_type VARCHAR(50) DEFAULT 'general',
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Step 3: Features Overview

### 3.1 AI Service (`src/services/aiService.ts`)
- **OpenAI Integration**: GPT-3.5-turbo for intelligent responses
- **Context Awareness**: Understands user events and preferences
- **Action Extraction**: Identifies actionable items from conversations
- **Fallback Responses**: Works without OpenAI for basic functionality

### 3.2 Chat Components
- **ChatBubble**: Message display with actions and suggestions
- **ChatInput**: Message input with voice support and quick actions
- **FloatingChatButton**: Floating action button for easy access

### 3.3 Chat Screens
- **ChatScreen**: Main chat interface with different session types
- **Context-Aware**: Adapts based on current event or screen

## Step 4: Usage Examples

### 4.1 Basic Chat Usage
```typescript
import { AIService } from '@/services/aiService';

// Create a chat session
const session = await AIService.createChatSession(userId, 'general');

// Send a message and get AI response
const messages = [{ 
  id: '1', 
  role: 'user', 
  content: 'Help me plan a wedding', 
  timestamp: new Date().toISOString() 
}];

const response = await AIService.generateResponse(messages, {}, 'event_planning');
```

### 4.2 Event-Specific Assistance
```typescript
// Get help for a specific event
const response = await AIService.getEventPlanningAssistance(
  eventId, 
  "What vendors do I need for my wedding?"
);
```

### 4.3 Vendor Recommendations
```typescript
// Get AI-powered vendor recommendations
const recommendations = await AIService.getVendorRecommendations(
  'wedding',
  25000,
  'New York'
);
```

## Step 5: Chat Session Types

### 5.1 General Chat (`general`)
- General event planning assistance
- Answers questions about the app
- Provides tips and best practices

### 5.2 Event Planning (`event_planning`)
- Focused on creating and managing events
- Helps with timeline and checklist creation
- Provides event-specific recommendations

### 5.3 Vendor Search (`vendor_search`)
- Helps find and recommend vendors
- Considers budget, location, and event type
- Provides vendor comparison advice

### 5.4 Budget Planning (`budget_planning`)
- Assists with budget allocation
- Provides cost-saving suggestions
- Helps track expenses

## Step 6: Customization Options

### 6.1 System Prompts
Modify the system prompts in `AIService.SYSTEM_PROMPTS` to customize the AI's personality and expertise:

```typescript
private static readonly SYSTEM_PROMPTS = {
  general: `Your custom prompt here...`,
  event_planning: `Your event planning prompt...`,
  // ... other prompts
};
```

### 6.2 Action Types
Add new action types in the `ChatAction` interface:

```typescript
export interface ChatAction {
  type: 'create_event' | 'find_vendors' | 'your_new_action';
  label: string;
  data: any;
  icon?: string;
}
```

### 6.3 Fallback Responses
Customize fallback responses for when OpenAI is unavailable:

```typescript
private static getFallbackResponse(userMessage: string, sessionType: string): AIResponse {
  // Your custom fallback logic
}
```

## Step 7: Integration with App Screens

### 7.1 Add Floating Chat Button
```typescript
import { FloatingChatButton } from '@/components/chat/FloatingChatButton';

// In your screen component
<FloatingChatButton 
  sessionType="event_planning" 
  eventId={currentEventId}
/>
```

### 7.2 Navigate to Chat
```typescript
import { useNavigation } from '@react-navigation/native';

const navigation = useNavigation();

// Navigate to chat with context
navigation.navigate('Chat', {
  sessionType: 'vendor_search',
  eventId: 'event-123'
});
```

## Step 8: Testing the Chatbot

### 8.1 Test Scenarios
1. **Event Creation**: "Help me plan a birthday party"
2. **Vendor Search**: "Find photographers in New York"
3. **Budget Planning**: "How should I allocate a $5000 budget?"
4. **General Questions**: "What's the best time to send invitations?"

### 8.2 Expected Responses
- Contextual and helpful responses
- Actionable suggestions with buttons
- Follow-up questions when needed
- Specific recommendations based on user data

## Step 9: Performance Optimization

### 9.1 Message Limiting
- Keep conversation history to last 10 messages
- Implement message cleanup for old sessions

### 9.2 Caching
- Cache common responses
- Store user preferences for faster context building

### 9.3 Error Handling
- Graceful fallbacks when OpenAI is unavailable
- Retry logic for failed API calls
- User-friendly error messages

## Step 10: Security Considerations

### 10.1 API Key Security
- Never expose API keys in client code
- Use environment variables
- Consider server-side proxy for production

### 10.2 Data Privacy
- Don't send sensitive user data to OpenAI
- Implement data retention policies
- Allow users to delete chat history

### 10.3 Rate Limiting
- Implement client-side rate limiting
- Monitor API usage and costs
- Set up usage alerts

## Troubleshooting

### Common Issues

**1. "OpenAI API error: 401"**
- Check your API key is correct
- Verify the key has sufficient credits
- Ensure the key is properly set in environment variables

**2. "Chat session not found"**
- Verify the session was created successfully
- Check database connection
- Ensure user permissions are correct

**3. "Slow response times"**
- Check your internet connection
- Consider reducing message history
- Implement response caching

**4. "Actions not working"**
- Verify navigation is properly set up
- Check action handlers in ChatScreen
- Ensure screen names match navigation config

## Advanced Features

### Voice Input
- Implement speech-to-text using Expo Speech
- Add voice response using text-to-speech
- Support multiple languages

### Smart Suggestions
- Learn from user behavior
- Provide proactive suggestions
- Context-aware quick actions

### Multi-language Support
- Translate system prompts
- Support user's preferred language
- Localize responses and actions

## Cost Management

### OpenAI API Costs
- Monitor token usage
- Set up billing alerts
- Consider using GPT-3.5-turbo for cost efficiency
- Implement smart caching to reduce API calls

### Optimization Tips
- Limit conversation history
- Use shorter system prompts
- Cache common responses
- Implement user-based rate limiting

## Support

For additional help:
1. Check OpenAI documentation: [platform.openai.com/docs](https://platform.openai.com/docs)
2. Review React Navigation docs for screen integration
3. Test with different user scenarios
4. Monitor API usage and performance

The AI chatbot system is now ready to provide intelligent assistance to your users!