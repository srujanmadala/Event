/**
 * Integrated ML-Powered Event Planning Assistant
 * Combines all ML services into a unified intelligent assistant
 */

import { generateResponse, ChatMessage, AIContext } from '../aiService';
import { HybridRecommendationEngine } from '../ml/collaborativeFiltering';
import { EventPlanningService } from '../eventPlanningIntelligence';
import { SmartReminderService } from '../ml/smartReminderOptimization';
import { VendorMLService } from '../ml/vendorRankingEngine';
import { BudgetMLService } from '../ml/budgetPrediction';
import { PreferenceLearningService } from '../ml/userPreferenceLearning';
import { enhancedNLPService, NLPResult, Entity } from '../ml/enhancedNLPService';
import { nlpRecommendationEngine } from '../ml/nlpRecommendationEngine';

export interface IntentRecognitionResult {
  intent: 
    | 'plan_event'
    | 'find_vendor'
    | 'gift_recommendation'
    | 'budget_planning'
    | 'set_reminder'
    | 'check_status'
    | 'general_question'
    | 'greeting'
    | 'help';
  entities: {
    eventType?: string;
    date?: string;
    guestCount?: number;
    budget?: number;
    location?: string;
    vendorCategory?: string;
    recipientDetails?: string;
    taskType?: string;
    relationship?: string;
    age?: number;
  };
  confidence: number;
  sentiment?: 'positive' | 'neutral' | 'negative';
  requiresFollowUp?: boolean;
  suggestedFollowUp?: string;
}

export interface MLEnhancedResponse {
  message: string;
  intent: string;
  actions?: Array<{
    type: 'create_event' | 'search_vendor' | 'set_budget' | 'add_reminder' | 'show_gifts';
    label: string;
    data: any;
  }>;
  suggestions?: string[];
  mlInsights?: {
    userCluster?: string;
    personalizedTip?: string;
    predictedBudget?: number;
    optimalTiming?: string;
  };
}

export class IntegratedMLAssistant {
  /**
   * Process user message with full ML pipeline
   */
  static async processMessage(
    userId: string,
    userMessage: string,
    conversationHistory: ChatMessage[] = []
  ): Promise<MLEnhancedResponse> {
    try {
      // Step 1: Recognize intent and extract entities using Enhanced NLP
      const intent = await this.recognizeIntent(userId, userMessage);
      
      // Step 2: Check if we need to ask for clarification
      if (intent.requiresFollowUp && intent.confidence < 0.7) {
        return {
          message: intent.suggestedFollowUp || 'Could you provide more details?',
          intent: intent.intent,
          suggestions: this.getQuickSuggestions(intent.intent),
        };
      }
      
      // Step 3: Get user preference profile for personalization
      const userProfile = await PreferenceLearningService.buildUserProfile(userId);
      
      // Step 4: Process based on intent with ML enhancements
      let response: MLEnhancedResponse;
      
      switch (intent.intent) {
        case 'plan_event':
          response = await this.handleEventPlanning(userId, intent, userProfile);
          break;
        
        case 'find_vendor':
          response = await this.handleVendorSearch(userId, intent, userProfile);
          break;
        
        case 'gift_recommendation':
          response = await this.handleGiftRecommendation(userId, intent, userMessage);
          break;
        
        case 'budget_planning':
          response = await this.handleBudgetPlanning(userId, intent, userProfile);
          break;
        
        case 'set_reminder':
          response = await this.handleReminderCreation(userId, intent);
          break;
        
        case 'greeting':
          response = await this.handleGreeting(userProfile);
          break;
        
        case 'help':
          response = await this.handleHelp();
          break;
        
        case 'check_status':
          response = await this.handleStatusCheck(userId, intent);
          break;
        
        default:
          response = await this.handleGeneralQuery(userMessage, conversationHistory);
      }
      
      // Step 5: Add ML insights
      response.mlInsights = {
        ...response.mlInsights,
        userCluster: userProfile.clusterName,
        personalizedTip: this.getPersonalizedTip(userProfile),
      };
      
      // Step 6: Track interaction for learning
      await PreferenceLearningService.updatePreferences(userId, {
        type: 'search_performed',
        data: {
          query: userMessage,
          intent: intent.intent,
          confidence: intent.confidence,
          sentiment: intent.sentiment,
          timestamp: new Date().toISOString(),
        },
      });
      
      // Step 7: Update NLP context with assistant response
      enhancedNLPService.updateContextWithResponse(userId, response.message);
      
      return response;
    } catch (error) {
      console.error('Error processing message:', error);
      return {
        message: 'I apologize, but I encountered an error. Please try rephrasing your request.',
        intent: 'error',
        suggestions: [
          'Plan a birthday party',
          'Find vendors near me',
          'Suggest gift ideas',
        ],
      };
    }
  }
  
  /**
   * Get quick suggestions based on intent
   */
  private static getQuickSuggestions(intent: string): string[] {
    const suggestions: Record<string, string[]> = {
      plan_event: ['Birthday party', 'Wedding', 'Anniversary celebration', 'Corporate event'],
      find_vendor: ['Caterers', 'Photographers', 'Venues', 'Decorators'],
      gift_recommendation: ['For mom', 'For dad', 'For friend', 'Under $50'],
      budget_planning: ['Budget under $5000', 'Premium event', 'Cost breakdown'],
      set_reminder: ['Remind tomorrow', 'Remind next week', 'Set recurring reminder'],
    };
    
    return suggestions[intent] || ['Plan an event', 'Find vendors', 'Get gift ideas'];
  }
  
  /**
   * Handle greeting messages
   */
  private static async handleGreeting(userProfile: any): Promise<MLEnhancedResponse> {
    const greetings = [
      `Hello! 👋 I'm your AI event planning assistant. How can I help you today?`,
      `Hi there! Ready to help you plan something amazing. What would you like to do?`,
      `Hey! Great to see you. I can help with event planning, finding vendors, gift recommendations, and more!`,
    ];
    
    const message = greetings[Math.floor(Math.random() * greetings.length)];
    
    return {
      message,
      intent: 'greeting',
      suggestions: [
        'Plan an event',
        'Find vendors',
        'Recommend gifts',
        'Help with budget',
      ],
    };
  }
  
  /**
   * Handle help requests
   */
  private static async handleHelp(): Promise<MLEnhancedResponse> {
    const message = `I'm your AI-powered event planning assistant! Here's what I can help you with:

🎉 **Plan Events** - Create birthday parties, weddings, corporate events, and more
🏪 **Find Vendors** - Search for caterers, photographers, venues, decorators
🎁 **Gift Recommendations** - Get personalized gift ideas for anyone
💰 **Budget Planning** - Estimate costs and optimize your budget
⏰ **Smart Reminders** - Set intelligent reminders for tasks
📊 **Track Progress** - Check status of your event planning

Just tell me what you need in natural language, like:
- "Plan a birthday party for 50 guests"
- "Find photographers in my area under $2000"
- "Suggest gifts for my mom who loves gardening"`;

    return {
      message,
      intent: 'help',
      suggestions: [
        'Plan a birthday party',
        'Find vendors near me',
        'Recommend a gift',
        'Help with budget',
      ],
    };
  }
  
  /**
   * Handle status check requests
   */
  private static async handleStatusCheck(
    userId: string,
    intent: IntentRecognitionResult
  ): Promise<MLEnhancedResponse> {
    // This would integrate with event tracking service
    const message = `Here's a quick status update:

📋 **Active Events**: Check your dashboard for current events
✅ **Completed Tasks**: View in your checklist
🔔 **Upcoming Reminders**: Check notifications

Would you like me to show details for a specific event?`;

    return {
      message,
      intent: 'check_status',
      suggestions: [
        'Show my events',
        'View upcoming tasks',
        'Check reminders',
      ],
    };
  }

  /**
   * Recognize user intent using Enhanced NLP Service
   */
  private static async recognizeIntent(userId: string, userMessage: string): Promise<IntentRecognitionResult> {
    // Use the enhanced NLP service for semantic understanding
    const nlpResult = enhancedNLPService.processMessage(userId, userMessage);
    
    // Convert NLP entities to our format
    const entities: IntentRecognitionResult['entities'] = {};
    
    nlpResult.entities.forEach((entity: Entity) => {
      switch (entity.type) {
        case 'eventType':
          entities.eventType = entity.normalizedValue || entity.value;
          break;
        case 'vendorCategory':
          entities.vendorCategory = entity.normalizedValue || entity.value;
          break;
        case 'budget':
          entities.budget = entity.normalizedValue || entity.value;
          break;
        case 'guestCount':
          entities.guestCount = entity.normalizedValue || entity.value;
          break;
        case 'date':
          entities.date = entity.normalizedValue || entity.value;
          break;
        case 'location':
          entities.location = entity.normalizedValue || entity.value;
          break;
        case 'relationship':
          entities.relationship = entity.normalizedValue || entity.value;
          break;
        case 'age':
          entities.age = entity.normalizedValue || entity.value;
          break;
      }
    });
    
    // Map NLP intent to our intent types
    let intent: IntentRecognitionResult['intent'] = 'general_question';
    
    switch (nlpResult.intent) {
      case 'plan_event':
        intent = 'plan_event';
        break;
      case 'find_vendor':
        intent = 'find_vendor';
        break;
      case 'gift_recommendation':
        intent = 'gift_recommendation';
        break;
      case 'budget_planning':
        intent = 'budget_planning';
        break;
      case 'set_reminder':
        intent = 'set_reminder';
        break;
      case 'check_status':
        intent = 'check_status';
        break;
      case 'greeting':
        intent = 'greeting';
        break;
      case 'help':
        intent = 'help';
        break;
      default:
        intent = 'general_question';
    }
    
    return {
      intent,
      entities,
      confidence: nlpResult.confidence,
      sentiment: nlpResult.sentiment,
      requiresFollowUp: nlpResult.requiresFollowUp,
      suggestedFollowUp: nlpResult.suggestedFollowUp,
    };
  }

  /**
   * Handle event planning requests with full ML pipeline
   */
  private static async handleEventPlanning(
    userId: string,
    intent: IntentRecognitionResult,
    userProfile: any
  ): Promise<MLEnhancedResponse> {
    const eventType = intent.entities.eventType || 'birthday';
    const guestCount = intent.entities.guestCount || 50;
    const budget = intent.entities.budget || userProfile.behaviorPatterns.avgEventBudget;
    
    // Use Event Planning Intelligence
    const eventPlan = await EventPlanningService.generateEventPlan(eventType, {
      guestCount,
      budget,
    });
    
    // Use Budget Prediction
    const budgetPrediction = await BudgetMLService.predictBudget(
      eventType,
      guestCount,
      'Default',
      intent.entities.date
    );
    
    const message = `I'll help you plan an amazing ${eventType}! Based on your preferences and ${guestCount} guests, here's what I suggest:

**Recommended Budget:** $${budgetPrediction.totalPredicted}

**Top Theme Ideas:**
${eventPlan.suggestions.themes.slice(0, 3).map((theme, i) => 
  `${i + 1}. **${theme.theme}** - ${theme.description}`
).join('\n')}

**Budget Breakdown:**
${budgetPrediction.categoryPredictions.slice(0, 5).map(cat => 
  `• ${cat.category}: $${cat.predictedAmount} (${cat.reasoning})`
).join('\n')}

Would you like me to:
1. Find vendors for specific categories
2. Create a detailed checklist
3. Generate gift recommendations for your guests`;

    return {
      message,
      intent: 'plan_event',
      actions: [
        {
          type: 'create_event',
          label: 'Create Event',
          data: {
            eventType,
            guestCount,
            budget: budgetPrediction.totalPredicted,
            suggestions: eventPlan,
          },
        },
      ],
      suggestions: [
        'Find caterers',
        'Search for venues',
        'Show me decorators',
      ],
      mlInsights: {
        predictedBudget: budgetPrediction.totalPredicted,
        personalizedTip: `Based on your cluster (${userProfile.clusterName}), consider ${userProfile.preferences.stylePreferences[0] || 'modern'} styling.`,
      },
    };
  }

  /**
   * Handle vendor search with ML ranking
   */
  private static async handleVendorSearch(
    userId: string,
    intent: IntentRecognitionResult,
    userProfile: any
  ): Promise<MLEnhancedResponse> {
    const category = intent.entities.vendorCategory || 'all';
    const budget = intent.entities.budget || userProfile.preferences.budgetRange.max;
    
    // Use ML-enhanced vendor ranking
    const rankedVendors = await VendorMLService.getMLRankedVendors(category, {
      budget,
      eventType: intent.entities.eventType,
    }, {
      limit: 5,
    });
    
    let message: string;
    if (rankedVendors.length > 0) {
      message = `I found ${rankedVendors.length} highly-rated ${category} vendors for you:\n\n`;
      
      rankedVendors.forEach((result, i) => {
        const vendor = result.vendor;
        const scores = result.mlScore;
        message += `**${i + 1}. ${vendor.name}**\n`;
        message += `   Rating: ⭐ ${vendor.rating}/5 | Match Score: ${scores.finalScore}/10\n`;
        message += `   ${vendor.description?.substring(0, 100)}...\n\n`;
      });
    } else {
      message = `I'm currently searching for the best ${category} vendors in your area. Would you like to specify your location or budget range?`;
    }

    return {
      message,
      intent: 'find_vendor',
      actions: [
        {
          type: 'search_vendor',
          label: `View ${category} vendors`,
          data: { category, vendors: rankedVendors },
        },
      ],
      suggestions: [
        'Show me reviews',
        'Compare prices',
        'Check availability',
      ],
    };
  }

  /**
   * Handle gift recommendations - uses NLP Recommendation Engine
   */
  private static async handleGiftRecommendation(
    userId: string,
    intent: IntentRecognitionResult,
    originalMessage?: string
  ): Promise<MLEnhancedResponse> {
    // Check if we have enough info to generate recommendations
    const hasSubstantialInfo = 
      intent.entities.recipientDetails || 
      intent.entities.relationship ||
      intent.entities.age ||
      intent.entities.budget ||
      (originalMessage && originalMessage.length > 30);
    
    if (hasSubstantialInfo && originalMessage) {
      try {
        // Use the NLP Recommendation Engine for detailed analysis
        const nlpResult = await nlpRecommendationEngine.processInput(originalMessage);
        
        if (nlpResult.recommendations.length > 0) {
          const features = nlpResult.extracted_features;
          let message = `🎁 **Gift Recommendations**\n\n`;
          
          // Show extracted understanding
          message += `**I understood:**\n`;
          if (features.occasion) message += `• Occasion: ${features.occasion.replace('_', ' ')}\n`;
          if (features.recipient) message += `• For: ${features.recipient.replace('_', ' ')}\n`;
          if (features.budget) message += `• Budget: ${features.budget}\n`;
          if (features.interests.length > 0) message += `• Interests: ${features.interests.join(', ')}\n`;
          if (features.emotion) message += `• Vibe: ${features.emotion}\n`;
          if (features.urgency) message += `• Urgency: ${features.urgency}\n`;
          
          message += `\n**Top Recommendations:**\n`;
          
          nlpResult.recommendations.slice(0, 5).forEach((rec, i) => {
            message += `\n${i + 1}. **${rec.product_name}** (${rec.category})\n`;
            message += `   💰 ${rec.price_range}\n`;
            message += `   ${rec.reason}\n`;
            if (rec.personalization_note) {
              message += `   ✨ *${rec.personalization_note}*\n`;
            }
          });
          
          return {
            message,
            intent: 'gift_recommendation',
            actions: [
              {
                type: 'show_gifts',
                label: 'Browse these gifts',
                data: { recommendations: nlpResult.recommendations },
              },
            ],
            suggestions: [
              'Show me more options',
              'Something cheaper',
              'More personalized gifts',
            ],
          };
        }
      } catch (error) {
        console.error('Error processing gift recommendation:', error);
        // Fall through to default prompt
      }
    }
    
    // Not enough info - ask for more details
    const message = `I'd love to help you find the perfect gift! Tell me about the person:

- What's their age?
- What are their hobbies and interests?
- What's your relationship with them?
- What's your budget?

Or you can simply describe them, like: "My mom, she's 55, loves gardening and cooking"`;

    return {
      message,
      intent: 'gift_recommendation',
      suggestions: [
        'Gift for my dad who loves golf',
        'Birthday gift for 10-year-old',
        'Anniversary gift under $100',
      ],
    };
  }

  /**
   * Handle budget planning
   */
  private static async handleBudgetPlanning(
    userId: string,
    intent: IntentRecognitionResult,
    userProfile: any
  ): Promise<MLEnhancedResponse> {
    const budget = intent.entities.budget || 5000;
    const eventType = intent.entities.eventType || 'birthday';
    const guestCount = intent.entities.guestCount || 50;
    
    // Generate budget tiers
    const tiers = await BudgetMLService.generateBudgetTiers(eventType, guestCount, 'Default');
    
    const message = `Based on your ${eventType} with ${guestCount} guests, here are three budget options:

**💰 Basic Plan - $${tiers[0].totalCost}**
${tiers[0].description}

**✨ Standard Plan - $${tiers[1].totalCost}** (Recommended)
${tiers[1].description}

**👑 Premium Plan - $${tiers[2].totalCost}**
${tiers[2].description}

Your typical budget range is $${userProfile.preferences.budgetRange.min}-$${userProfile.preferences.budgetRange.max}. The Standard plan fits your profile well!`;

    return {
      message,
      intent: 'budget_planning',
      actions: [
        {
          type: 'set_budget',
          label: 'Set Budget',
          data: { tiers },
        },
      ],
      suggestions: [
        'Show cost breakdown',
        'Optimize my budget',
        'Get savings tips',
      ],
      mlInsights: {
        predictedBudget: tiers[1].totalCost,
      },
    };
  }

  /**
   * Handle reminder creation with smart timing
   */
  private static async handleReminderCreation(
    userId: string,
    intent: IntentRecognitionResult
  ): Promise<MLEnhancedResponse> {
    const taskType = intent.entities.taskType || 'general';
    const dueDate = intent.entities.date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    
    // Calculate optimal reminder time
    const optimalTime = await SmartReminderService.calculateOptimalReminderTime(
      userId,
      dueDate,
      taskType,
      7 // default priority
    );
    
    const message = `I'll set a smart reminder for you! Based on your behavior patterns, I recommend sending the reminder at:

📅 ${new Date(optimalTime.recommendedTime).toLocaleString()}

Reasons:
${optimalTime.reasoning.map(r => `• ${r}`).join('\n')}

This timing gives you enough lead time while matching your typical response patterns.`;

    return {
      message,
      intent: 'set_reminder',
      actions: [
        {
          type: 'add_reminder',
          label: 'Create Reminder',
          data: {
            task: taskType,
            dueDate,
            optimalTime: optimalTime.recommendedTime,
          },
        },
      ],
      mlInsights: {
        optimalTiming: new Date(optimalTime.recommendedTime).toLocaleString(),
      },
    };
  }

  /**
   * Handle general queries
   */
  private static async handleGeneralQuery(
    message: string,
    history: ChatMessage[]
  ): Promise<MLEnhancedResponse> {
    const aiResponse = await generateResponse(message, {
      conversationHistory: history,
    }, 'chat');
    
    return {
      message: aiResponse.message,
      intent: 'general_question',
      suggestions: aiResponse.suggestions || [
        'Plan an event',
        'Find vendors',
        'Get gift ideas',
      ],
    };
  }

  /**
   * Get personalized tip based on user cluster
   */
  private static getPersonalizedTip(userProfile: any): string {
    const tips: Record<string, string[]> = {
      'Premium Quick Planners': [
        'Book premium vendors early - they fill up fast!',
        'Consider concierge services for hassle-free planning',
      ],
      'Budget Careful Planners': [
        'DIY some elements to maximize your budget',
        'Book vendors 4-6 months ahead for better rates',
      ],
      'Mid-Range Quick Planners': [
        'Package deals often offer great value',
        'Check vendor availability before finalizing dates',
      ],
    };
    
    const clusterTips = tips[userProfile.clusterName] || [
      'Plan ahead for the best vendor selection',
    ];
    
    return clusterTips[Math.floor(Math.random() * clusterTips.length)];
  }
}

export const MLChatbot = IntegratedMLAssistant;
