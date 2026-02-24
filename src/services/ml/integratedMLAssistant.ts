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

export interface IntentRecognitionResult {
  intent: 
    | 'plan_event'
    | 'find_vendor'
    | 'gift_recommendation'
    | 'budget_planning'
    | 'set_reminder'
    | 'general_question'
    | 'greeting';
  entities: {
    eventType?: string;
    date?: string;
    guestCount?: number;
    budget?: number;
    location?: string;
    vendorCategory?: string;
    recipientDetails?: string;
    taskType?: string;
  };
  confidence: number;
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
      // Step 1: Recognize intent and extract entities
      const intent = await this.recognizeIntent(userMessage);
      
      // Step 2: Get user preference profile for personalization
      const userProfile = await PreferenceLearningService.buildUserProfile(userId);
      
      // Step 3: Process based on intent with ML enhancements
      let response: MLEnhancedResponse;
      
      switch (intent.intent) {
        case 'plan_event':
          response = await this.handleEventPlanning(userId, intent, userProfile);
          break;
        
        case 'find_vendor':
          response = await this.handleVendorSearch(userId, intent, userProfile);
          break;
        
        case 'gift_recommendation':
          response = await this.handleGiftRecommendation(userId, intent);
          break;
        
        case 'budget_planning':
          response = await this.handleBudgetPlanning(userId, intent, userProfile);
          break;
        
        case 'set_reminder':
          response = await this.handleReminderCreation(userId, intent);
          break;
        
        default:
          response = await this.handleGeneralQuery(userMessage, conversationHistory);
      }
      
      // Step 4: Add ML insights
      response.mlInsights = {
        userCluster: userProfile.clusterName,
        personalizedTip: this.getPersonalizedTip(userProfile),
      };
      
      // Step 5: Track interaction for learning
      await PreferenceLearningService.updatePreferences(userId, {
        type: 'search_performed',
        data: {
          query: userMessage,
          intent: intent.intent,
          timestamp: new Date().toISOString(),
        },
      });
      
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
   * Recognize user intent using NLP
   */
  private static async recognizeIntent(userMessage: string): Promise<IntentRecognitionResult> {
    const lowercaseMessage = userMessage.toLowerCase();
    
    // Pattern matching for intent recognition
    const intentPatterns = {
      plan_event: /\b(plan|organize|create|arrange|host)\b.*\b(event|party|celebration|wedding|birthday|anniversary)\b/,
      find_vendor: /\b(find|search|look for|need|recommend)\b.*\b(vendor|caterer|photographer|decorator|venue|florist)\b/,
      gift_recommendation: /\b(gift|present|recommend|suggest|buy|purchase)\b.*\b(for|ideas|suggestion)\b/,
      budget_planning: /\b(budget|cost|expense|money|afford|price)\b/,
      set_reminder: /\b(remind|reminder|notify|alert)\b/,
      greeting: /^(hi|hello|hey|good morning|good evening)/,
    };
    
    let detectedIntent: IntentRecognitionResult['intent'] = 'general_question';
    let confidence = 0.5;
    
    for (const [intent, pattern] of Object.entries(intentPatterns)) {
      if (pattern.test(lowercaseMessage)) {
        detectedIntent = intent as IntentRecognitionResult['intent'];
        confidence = 0.8;
        break;
      }
    }
    
    // Extract entities
    const entities: IntentRecognitionResult['entities'] = {};
    
    // Event type extraction
    const eventTypes = ['birthday', 'wedding', 'anniversary', 'corporate', 'graduation', 'baby shower'];
    eventTypes.forEach(type => {
      if (lowercaseMessage.includes(type)) {
        entities.eventType = type;
      }
    });
    
    // Number extraction (guest count or budget)
    const numbers = userMessage.match(/\b(\d+)\b/g);
    if (numbers) {
      const num = parseInt(numbers[0]);
      if (num > 1000) {
        entities.budget = num;
      } else if (num > 0) {
        entities.guestCount = num;
      }
    }
    
    // Budget extraction with $ or currency mention
    const budgetMatch = userMessage.match(/\$(\d+(?:,\d{3})*(?:\.\d{2})?)/);
    if (budgetMatch) {
      entities.budget = parseFloat(budgetMatch[1].replace(/,/g, ''));
    }
    
    // Date extraction (simple patterns)
    const datePatterns = ['next week', 'next month', 'this weekend', 'tomorrow'];
    datePatterns.forEach(pattern => {
      if (lowercaseMessage.includes(pattern)) {
        entities.date = pattern;
      }
    });
    
    // Vendor category extraction
    const vendorCategories = ['caterer', 'photographer', 'venue', 'decorator', 'florist', 'dj', 'baker'];
    vendorCategories.forEach(category => {
      if (lowercaseMessage.includes(category)) {
        entities.vendorCategory = category;
      }
    });
    
    return {
      intent: detectedIntent,
      entities,
      confidence,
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
   * Handle gift recommendations
   */
  private static async handleGiftRecommendation(
    userId: string,
    intent: IntentRecognitionResult
  ): Promise<MLEnhancedResponse> {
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
