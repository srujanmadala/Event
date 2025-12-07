/**
 * AI Service using OpenRouter API
 * Handles chatbot conversations and AI-powered features
 */

const OPENROUTER_API_KEY = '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';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = 'openai/gpt-5.1-codex-max';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    actions?: ChatAction[];
    suggestions?: string[];
    confidence?: number;
    [key: string]: any;
  };
}

export interface ChatSession {
  id: string;
  user_id: string;
  event_id?: string;
  messages: ChatMessage[];
  context: any;
  session_type: 'general' | 'event_planning' | 'vendor_search' | 'budget_planning';
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AIResponse {
  message: string;
  actions?: ChatAction[];
  suggestions?: string[];
  confidence?: number;
}

export interface ChatAction {
  type: string;
  label: string;
  icon?: string;
  data?: any;
}

export interface AIContext {
  sessionType?: string;
  eventId?: string;
  conversationHistory?: ChatMessage[];
  userContext?: {
    currentEvent?: any;
    recentEvents?: any[];
  };
  occasionType?: string;
  budget?: number;
  recipientAge?: number;
  recipientGender?: string;
}

/**
 * Generate AI response using OpenRouter API
 */
export const generateResponse = async (
  messages: string | ChatMessage[],
  context?: AIContext,
  mode: 'chat' | 'gift' | 'general' = 'general'
): Promise<AIResponse> => {
  try {
    // Convert messages to OpenRouter format
    let openRouterMessages: Array<{ role: string; content: string }> = [];

    // Build context-aware system prompt based on mode
    let systemPrompt = '';
    
    if (mode === 'gift') {
      systemPrompt = `You are an expert gift recommendation assistant. Analyze the user's description of a person (age, relationship, interests, personality traits, hobbies, etc.) and provide personalized gift recommendations.

Context:
${context?.occasionType ? `- Occasion: ${context.occasionType}` : ''}
${context?.budget ? `- Budget: $${context.budget}` : ''}
${context?.recipientAge ? `- Age: ${context.recipientAge}` : ''}
${context?.recipientGender ? `- Gender: ${context.recipientGender}` : ''}

Provide thoughtful, personalized gift recommendations based on the user's description. Consider:
1. The person's interests and hobbies
2. Their personality traits
3. The relationship with the user
4. The occasion
5. Budget constraints

Format your response as a JSON object with this structure:
{
  "recommendations": [
    {
      "name": "Gift Name",
      "description": "Why this gift is perfect",
      "category": "Category",
      "price": estimated_price,
      "reasoning": "Why this matches the person's profile"
    }
  ],
  "summary": "Brief summary of recommendations"
}`;
    } else if (mode === 'chat') {
      systemPrompt = `You are a helpful event planning assistant. Help users plan their events, manage budgets, find vendors, and answer questions about event planning.

${context?.userContext?.currentEvent ? `Current Event Context: ${JSON.stringify(context.userContext.currentEvent)}` : ''}
${context?.userContext?.recentEvents ? `Recent Events: ${context.userContext.recentEvents.length} events` : ''}

Provide helpful, concise, and actionable advice.`;
    } else {
      systemPrompt = 'You are a helpful assistant. Provide clear, concise, and helpful responses.';
    }

    // Add system prompt
    if (systemPrompt) {
      openRouterMessages.push({
        role: 'system',
        content: systemPrompt,
      });
    }

    // Add user messages
    if (typeof messages === 'string') {
      // Single message
      openRouterMessages.push({
        role: 'user',
        content: messages,
      });
    } else {
      // Multiple messages (conversation history)
      messages.forEach(msg => {
        if (msg.role === 'system') {
          // System messages are already handled above
          return;
        }
        openRouterMessages.push({
          role: msg.role,
          content: msg.content,
        });
      });
    }

    // Make API call to OpenRouter with retry logic
    let lastError: any = null;
    const maxRetries = 2;
    let retryDelay = 1000; // Start with 1 second

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(OPENROUTER_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          },
          body: JSON.stringify({
            model: OPENROUTER_MODEL,
            messages: openRouterMessages,
            temperature: mode === 'gift' ? 0.7 : 0.9,
            max_tokens: mode === 'gift' ? 4096 : 2048,
            reasoning: {
              enabled: true,
            },
          }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: { message: 'Unknown error' } }));
          
          // Handle rate limit error (429)
          if (response.status === 429) {
            const retryAfter = response.headers.get('retry-after');
            const retrySeconds = retryAfter ? parseInt(retryAfter) : 60;
            
            if (attempt < maxRetries) {
              console.warn(`Rate limit exceeded. Retrying after ${retrySeconds} seconds... (Attempt ${attempt + 1}/${maxRetries + 1})`);
              await new Promise(resolve => setTimeout(resolve, retrySeconds * 1000));
              continue;
            }
            
            // If all retries failed, throw user-friendly error
            throw new Error(
              `API rate limit exceeded. Please wait a few minutes and try again.`
            );
          }
          
          // Handle other API errors
          console.error('OpenRouter API Error:', JSON.stringify(errorData, null, 2));
          throw new Error(
            errorData.error?.message || 
            `OpenRouter API error: ${response.status}`
          );
        }

        // Success - break out of retry loop
        const data = await response.json();
        
        // Log response for debugging
        console.log('OpenRouter API Response received:', {
          hasChoices: !!data.choices,
          choicesLength: data.choices?.length || 0,
          firstChoice: data.choices?.[0] ? {
            hasMessage: !!data.choices[0].message,
            hasContent: !!data.choices[0].message?.content,
            finishReason: data.choices[0].finish_reason,
          } : null,
        });
        
        return processOpenRouterResponse(data, mode);
        
      } catch (error: any) {
        lastError = error;
        
        // If it's a rate limit error and we've exhausted retries, throw it
        if (error.message?.includes('rate limit') || error.message?.includes('quota')) {
          throw error;
        }
        
        // For other errors, wait before retrying
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          retryDelay *= 2; // Exponential backoff
          continue;
        }
        
        // If all retries failed, throw the error
        throw error;
      }
    }

    // This should never be reached, but TypeScript needs it
    throw lastError || new Error('Failed to generate response');
    
  } catch (error: any) {
    console.error('Error generating AI response:', error);
    
    // Return user-friendly error message
    const errorMessage = error.message?.includes('quota') || error.message?.includes('quota exceeded')
      ? 'The AI service is currently at capacity. Please try again in a few minutes.'
      : mode === 'gift' 
        ? 'I apologize, but I encountered an error generating gift recommendations. Please try again or provide more details about the person.'
        : 'I apologize, but I encountered an error. Please try again.';
    
    return {
      message: errorMessage,
      confidence: 0.0,
    };
  }
};

/**
 * Process OpenRouter API response
 */
function processOpenRouterResponse(data: any, mode: 'chat' | 'gift' | 'general'): AIResponse {
  // Check response structure
  if (!data || !data.choices || !Array.isArray(data.choices) || data.choices.length === 0) {
    console.error('Invalid OpenRouter response structure:', data);
    throw new Error('Invalid response: No choices found');
  }
  
  const choice = data.choices[0];
  
  // Check finish reason
  if (choice.finish_reason && choice.finish_reason !== 'stop') {
    console.warn('Finish reason:', choice.finish_reason);
    if (choice.finish_reason === 'content_filter') {
      throw new Error('Response was blocked due to content filters. Please try rephrasing.');
    } else if (choice.finish_reason === 'length') {
      console.warn('Response was truncated due to token limit - prompt may be too long');
    }
  }
  
  // Extract text from OpenRouter response
  const text = choice.message?.content;
  
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    console.error('Empty or invalid text in response. Choice:', JSON.stringify(choice, null, 2));
    throw new Error('Empty response from API. The model did not generate any text.');
  }
  
  console.log('Successfully extracted text, length:', text.length);

  // Parse response based on mode
  if (mode === 'gift') {
    try {
      // Try multiple methods to extract JSON
      let jsonString = '';
      
      // Method 1: Look for JSON in markdown code blocks
      const codeBlockMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
      if (codeBlockMatch) {
        jsonString = codeBlockMatch[1];
      } else {
        // Method 2: Look for JSON object (greedy match)
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jsonString = jsonMatch[0];
        }
      }
      
      if (jsonString) {
        // Try to fix common JSON issues
        // Remove trailing commas before closing braces/brackets
        jsonString = jsonString.replace(/,(\s*[}\]])/g, '$1');
        
        // Try to complete incomplete JSON if it ends abruptly
        if (!jsonString.trim().endsWith('}')) {
          // Count open vs close braces
          const openBraces = (jsonString.match(/\{/g) || []).length;
          const closeBraces = (jsonString.match(/\}/g) || []).length;
          const missingBraces = openBraces - closeBraces;
          
          if (missingBraces > 0) {
            // Try to complete the JSON
            jsonString = jsonString.trim();
            // Remove incomplete last property if present
            const lastComma = jsonString.lastIndexOf(',');
            if (lastComma > jsonString.lastIndexOf('}')) {
              jsonString = jsonString.substring(0, lastComma);
            }
            // Add missing closing braces
            jsonString += '}'.repeat(missingBraces);
          }
        }
        
        const parsed = JSON.parse(jsonString);
        console.log('Successfully parsed JSON from OpenRouter response');
        
        return {
          message: parsed.summary || text,
          confidence: 0.9,
          actions: parsed.recommendations?.map((rec: any, idx: number) => ({
            type: 'gift_recommendation',
            label: rec.name,
            data: rec,
          })),
        };
      }
    } catch (e: any) {
      console.warn('Failed to parse gift JSON:', e.message);
      console.warn('Response text (first 500 chars):', text.substring(0, 500));
      // Continue to return text response
    }
  }

  // Extract suggestions from response (look for bullet points or numbered lists)
  const suggestions = extractSuggestions(text);

  return {
    message: text,
    suggestions,
    confidence: 0.8,
  };
}

/**
 * Extract suggestions from AI response text
 */
function extractSuggestions(text: string): string[] {
  const suggestions: string[] = [];
  
  // Look for bullet points or numbered lists
  const lines = text.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (
      (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) ||
      /^\d+\.\s/.test(trimmed)
    ) {
      const suggestion = trimmed.replace(/^[-•*]\s*/, '').replace(/^\d+\.\s*/, '');
      if (suggestion.length > 0 && suggestion.length < 200) {
        suggestions.push(suggestion);
      }
    }
  }
  
  return suggestions.slice(0, 5); // Limit to 5 suggestions
}

/**
 * Generate personalized gift recommendations using NLP
 */
export const generateGiftRecommendations = async (
  personDescription: string,
  context?: {
    occasionType?: string;
    budget?: number;
    recipientAge?: number;
    recipientGender?: string;
    relationship?: string;
  }
): Promise<{
  analysis?: {
    extractedEntities?: {
      age?: string;
      lifeStage?: string;
      interests?: string[];
      personalityTraits?: string[];
      lifestyle?: string;
      relationshipContext?: string;
    };
    semanticInsights?: string;
  } | null;
  recommendations: Array<{
    name: string;
    description: string;
    category: string;
    price: number;
    reasoning: string;
    matchScore?: number;
    relevanceBreakdown?: {
      interestsMatch: number;
      personalityFit: number;
      relationshipAppropriate: number;
      occasionSuitable: number;
      budgetAligned: number;
    };
  }>;
  summary: string;
}> => {
  try {
    // More concise prompt to avoid MAX_TOKENS error
    const prompt = `Analyze this person description using NLP and recommend personalized gifts.

Person: "${personDescription}"
${context?.occasionType ? `Occasion: ${context.occasionType}` : ''}
${context?.budget ? `Budget: $${context.budget}` : ''}
${context?.recipientAge ? `Age: ${context.recipientAge}` : ''}
${context?.recipientGender ? `Gender: ${context.recipientGender}` : ''}
${context?.relationship ? `Relationship: ${context.relationship}` : ''}

Tasks:
1. Extract: age, interests, hobbies, personality traits, lifestyle
2. Understand: personality type, values, preferences
3. Match: gifts to person's profile using semantic similarity
4. Rank: by match score (0-50) = interests(0-10) + personality(0-10) + relationship(0-10) + occasion(0-10) + budget(0-10)

Return JSON only:
{
  "analysis": {
    "extractedEntities": {
      "age": "age or life stage",
      "lifeStage": "child/teen/young adult/adult/senior",
      "interests": ["interest1", "interest2"],
      "personalityTraits": ["trait1", "trait2"],
      "lifestyle": "brief description",
      "relationshipContext": "brief description"
    },
    "semanticInsights": "Brief NLP analysis summary"
  },
  "recommendations": [
    {
      "name": "Gift Name",
      "description": "Why this gift is perfect",
      "category": "Category",
      "price": number,
      "matchScore": 0-50,
      "reasoning": "Why this matches the person",
      "relevanceBreakdown": {
        "interestsMatch": 0-10,
        "personalityFit": 0-10,
        "relationshipAppropriate": 0-10,
        "occasionSuitable": 0-10,
        "budgetAligned": 0-10
      }
    }
  ],
  "summary": "Brief summary"
}

Provide 5-7 recommendations ranked by matchScore. Keep descriptions brief. Return valid JSON only.`;

    const response = await generateResponse(prompt, context, 'gift');
    
    // Try to parse JSON from response with improved extraction
    try {
      let jsonString = '';
      
      // Method 1: Look for JSON in markdown code blocks
      const codeBlockMatch = response.message.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
      if (codeBlockMatch) {
        jsonString = codeBlockMatch[1];
      } else {
        // Method 2: Look for JSON object
        const jsonMatch = response.message.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jsonString = jsonMatch[0];
        }
      }
      
      if (jsonString) {
        // Clean up JSON string
        jsonString = jsonString.replace(/,(\s*[}\]])/g, '$1'); // Remove trailing commas
        
        // Try to fix incomplete JSON (truncated response)
        const openBraces = (jsonString.match(/\{/g) || []).length;
        const closeBraces = (jsonString.match(/\}/g) || []).length;
        const isTruncated = openBraces > closeBraces && !jsonString.trim().endsWith('}');
        
        if (isTruncated) {
          console.warn('Detected truncated JSON response, attempting to extract partial data');
          
          // Try to find the last complete recommendation
          const recsStart = jsonString.indexOf('"recommendations": [');
          if (recsStart > 0) {
            // Find the last complete recommendation object (ends with },)
            const recsSection = jsonString.substring(recsStart);
            const lastCompleteRec = recsSection.lastIndexOf('},');
            
            if (lastCompleteRec > 0) {
              // Extract up to the last complete recommendation
              const beforeRecs = jsonString.substring(0, recsStart);
              const completeRecs = recsSection.substring(0, lastCompleteRec + 1);
              jsonString = beforeRecs + completeRecs + ']';
              
              // Now fix any remaining brace issues
              const remainingOpen = (jsonString.match(/\{/g) || []).length - (jsonString.match(/\}/g) || []).length;
              if (remainingOpen > 0) {
                jsonString += '}'.repeat(remainingOpen);
              }
            } else {
              // No complete recommendations, try to at least get the analysis
              const analysisEnd = jsonString.indexOf('"recommendations"');
              if (analysisEnd > 0) {
                jsonString = jsonString.substring(0, analysisEnd).trim();
                // Remove trailing comma
                jsonString = jsonString.replace(/,\s*$/, '');
                jsonString += '}';
              }
            }
          }
        }
        
        let parsed;
        try {
          parsed = JSON.parse(jsonString);
          if (isTruncated) {
            console.warn('Successfully parsed truncated JSON - some data may be incomplete');
          } else {
            console.log('Successfully parsed gift recommendations JSON');
          }
        } catch (parseError: any) {
          // If parsing still fails, try to extract partial data
          console.warn('JSON parse failed, attempting partial extraction:', parseError.message);
          
          parsed = {};
          
          // Try to extract analysis section
          const analysisMatch = jsonString.match(/"analysis"\s*:\s*(\{[\s\S]*?)(?=\s*[,}])/);
          if (analysisMatch) {
            try {
              // Try to complete the analysis object
              let analysisJson = analysisMatch[1];
              const analysisOpen = (analysisJson.match(/\{/g) || []).length;
              const analysisClose = (analysisJson.match(/\}/g) || []).length;
              if (analysisOpen > analysisClose) {
                analysisJson += '}'.repeat(analysisOpen - analysisClose);
              }
              parsed.analysis = JSON.parse(analysisJson);
            } catch (e) {
              // Ignore analysis parse errors
            }
          }
          
          // Try to extract complete recommendations
          const recsMatch = jsonString.match(/"recommendations"\s*:\s*\[([\s\S]*)/);
          if (recsMatch) {
            const recsText = recsMatch[1];
            // Find all complete recommendation objects
            const recPattern = /\{\s*"name"\s*:\s*"[^"]*"[\s\S]*?\}(?=\s*[,}\]])/g;
            const recMatches = recsText.match(recPattern);
            if (recMatches && recMatches.length > 0) {
              parsed.recommendations = [];
              for (const recText of recMatches) {
                try {
                  const rec = JSON.parse(recText);
                  parsed.recommendations.push(rec);
                } catch (e) {
                  // Skip incomplete recommendations
                }
              }
            }
          }
          
          if (!parsed.analysis && (!parsed.recommendations || parsed.recommendations.length === 0)) {
            throw parseError; // Re-throw if we couldn't extract anything useful
          }
          
          console.warn('Extracted partial data from truncated response');
        }
        
        return {
          analysis: parsed.analysis || null,
          recommendations: parsed.recommendations || [],
          summary: parsed.summary || response.message,
        };
      }
    } catch (e: any) {
      console.warn('Failed to parse gift recommendations JSON:', e.message);
      console.warn('Response message (first 500 chars):', response.message.substring(0, 500));
    }

    // Return empty recommendations if JSON parsing failed - only show AI results when properly parsed
    return {
      analysis: null,
      recommendations: [],
      summary: response.message,
    };
  } catch (error) {
    console.error('Error generating gift recommendations:', error);
    throw error;
  }
};

// Export as AIService for backward compatibility
export const AIService = {
  generateResponse: async (
    messages: string | ChatMessage[],
    context?: AIContext,
    mode: 'chat' | 'gift' | 'general' = 'general'
  ) => {
    return generateResponse(messages, context, mode);
  },
  generateGiftRecommendations,
};

