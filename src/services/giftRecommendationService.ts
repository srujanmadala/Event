import { generateGiftRecommendations } from './aiService';
import { HybridRecommendationEngine, UserGiftInteraction, GiftFeatures } from './ml/collaborativeFiltering';
import { nlpRecommendationEngine, RecommendationOutput, ExtractedFeatures } from './ml/nlpRecommendationEngine';
import { supabase } from '../../lib/supabase';

export interface GiftRecommendation {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  vendor: string;
  rating: number;
  occasion: string;
  ageGroup?: string;
  gender?: string;
  reasoning?: string;
  matchScore?: number;
  relevanceBreakdown?: {
    interestsMatch: number;
    personalityFit: number;
    relationshipAppropriate: number;
    occasionSuitable: number;
    budgetAligned: number;
  };
}

export interface NLPAnalysis {
  extractedEntities: {
    age?: string;
    lifeStage?: string;
    interests?: string[];
    personalityTraits?: string[];
    lifestyle?: string;
    relationshipContext?: string;
  };
  semanticInsights?: string;
}

export const GiftRecommendationService = {
  // Hybrid recommendation engine instance (internal use)
  hybridEngine: null as HybridRecommendationEngine | null,

  /**
   * Initialize the ML recommendation engine with historical data
   */
  async initializeMLEngine(userId: string): Promise<void> {
    try {
      if (!supabase) {
        console.warn('Supabase not initialized, skipping ML engine initialization');
        return;
      }

      this.hybridEngine = new HybridRecommendationEngine();
      
      // Load historical interaction data
      const { data: interactions, error } = await supabase
        .from('gift_interactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000);
      
      if (error) {
        console.error('Error loading interactions:', error);
        return;
      }
      
      // Train the model
      const formattedInteractions: UserGiftInteraction[] = (interactions || []).map((int: any) => ({
        userId: int.user_id,
        giftId: int.gift_id,
        interactionType: int.interaction_type,
        rating: int.rating,
        timestamp: int.created_at,
      }));
      
      this.hybridEngine.train(formattedInteractions);
      console.log('✅ ML recommendation engine initialized with', formattedInteractions.length, 'interactions');
    } catch (error) {
      console.error('Error initializing ML engine:', error);
    }
  },

  /**
   * Get ML-enhanced gift recommendations combining AI NLP with collaborative filtering
   */
  async getMLEnhancedRecommendations(
    userId: string,
    personDescription: string,
    context?: {
      occasionType?: string;
      budget?: number;
      recipientAge?: number;
      recipientGender?: string;
      relationship?: string;
    }
  ): Promise<GiftRecommendation[]> {
    try {
      // Initialize ML engine if not already done
      if (!this.hybridEngine) {
        await this.initializeMLEngine(userId);
      }

      // Step 1: Get AI-powered NLP recommendations
      const aiRecommendations = await this.getGiftRecommendations(personDescription, context);
      
      // Step 2: Get user preferences for content-based filtering
      const userPreferences = await this.getUserPreferences(userId);
      
      // Step 3: If we have ML engine and sufficient data, blend with ML recommendations
      if (this.hybridEngine && aiRecommendations.length > 0) {
        const mlRecommendations = this.hybridEngine.getRecommendations(
          userId,
          userPreferences,
          aiRecommendations.map(gift => ({
            id: gift.id,
            category: gift.category,
            priceRange: this.getPriceRange(gift.price),
            occasion: [gift.occasion],
            tags: [],
          })),
          {
            count: 10,
            collaborativeWeight: 0.4, // Weight ML collaborative filtering
            contentWeight: 0.2, // Weight content-based filtering
          }
        );
        
        // Blend AI NLP scores with ML scores
        const blendedRecommendations = aiRecommendations.map(gift => {
          const mlRec = mlRecommendations.find(r => r.giftId === gift.id);
          const mlScore = mlRec ? mlRec.score * 50 : 0; // Convert to 0-50 range
          const aiScore = gift.matchScore || 0;
          
          // Weighted blend: 60% AI NLP, 40% ML collaborative/content filtering
          const finalScore = aiScore * 0.6 + mlScore * 0.4;
          
          return {
            ...gift,
            matchScore: Math.round(finalScore),
            mlEnhanced: !!mlRec,
          };
        });
        
        // Re-sort by blended score
        return blendedRecommendations.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
      }
      
      // Fallback to pure AI recommendations
      return aiRecommendations;
    } catch (error) {
      console.error('Error getting ML-enhanced recommendations:', error);
      return [];
    }
  },

  /**
   * Get user preferences for content-based filtering
   */
  async getUserPreferences(userId: string): Promise<any> {
    try {
      if (!supabase) {
        return this.getDefaultPreferences();
      }

      const { data: user, error } = await supabase
        .from('users')
        .select('profile_preferences')
        .eq('id', userId)
        .single();
      
      if (error || !user?.profile_preferences) {
        return this.getDefaultPreferences();
      }
      
      return {
        favoriteCategories: user.profile_preferences.favorite_gift_categories || [],
        priceRangePreference: user.profile_preferences.price_range_preference || 'medium',
        preferredOccasions: user.profile_preferences.preferred_occasions || [],
        searchHistory: user.profile_preferences.recent_searches || [],
      };
    } catch (error) {
      console.error('Error getting user preferences:', error);
      return this.getDefaultPreferences();
    }
  },

  getDefaultPreferences(): any {
    return {
      favoriteCategories: [],
      priceRangePreference: 'medium',
      preferredOccasions: [],
      searchHistory: [],
    };
  },

  getPriceRange(price: number): 'low' | 'medium' | 'high' {
    if (price < 50) return 'low';
    if (price < 200) return 'medium';
    return 'high';
  },

  /**
   * Track gift interaction for collaborative filtering
   */
  async trackGiftInteraction(
    userId: string,
    giftId: string,
    interactionType: 'viewed' | 'purchased' | 'favorited' | 'rated',
    rating?: number
  ): Promise<void> {
    try {
      if (!supabase) return;

      await supabase.from('gift_interactions').insert({
        user_id: userId,
        gift_id: giftId,
        interaction_type: interactionType,
        rating: rating,
        created_at: new Date().toISOString(),
      });
      
      console.log('✅ Tracked gift interaction:', interactionType);
    } catch (error) {
      console.error('Error tracking gift interaction:', error);
    }
  },

  /**
   * Get AI-powered personalized gift recommendations using NLP
   * Analyzes person description using Gemini API with semantic understanding
   */
  async getGiftRecommendations(
    personDescription: string,
    context?: {
      occasionType?: string;
      budget?: number;
      recipientAge?: number;
      recipientGender?: string;
      relationship?: string;
      interests?: string[];
    }
  ): Promise<GiftRecommendation[]> {
    try {
      // Use Gemini API with NLP to analyze person description
      const aiResult = await generateGiftRecommendations(personDescription, {
        occasionType: context?.occasionType,
        budget: context?.budget,
        recipientAge: context?.recipientAge,
        recipientGender: context?.recipientGender,
        relationship: context?.relationship,
      });

      console.log('AI Result:', {
        hasRecommendations: !!aiResult.recommendations,
        recommendationsCount: aiResult.recommendations?.length || 0,
        hasAnalysis: !!aiResult.analysis,
        summary: aiResult.summary?.substring(0, 100),
      });

      // Check if we have recommendations
      if (!aiResult.recommendations || aiResult.recommendations.length === 0) {
        console.warn('No recommendations returned from AI');
        return [];
      }

      // Convert AI recommendations to GiftRecommendation format with ranking
      const recommendations: GiftRecommendation[] = aiResult.recommendations
        .filter((rec: any) => rec && rec.name) // Filter out invalid recommendations
        .map((rec: any, index: number) => ({
          id: `gift-ai-${index}`,
          name: rec.name || 'Gift',
          description: rec.description || rec.reasoning || 'A thoughtful gift recommendation',
          price: rec.price || (context?.budget ? context.budget * 0.3 : 50),
          category: rec.category || 'General',
          vendor: 'AI Recommended',
          rating: 4.5 + (rec.matchScore ? rec.matchScore / 100 : 0), // Boost rating based on match score
          occasion: context?.occasionType || 'general',
          reasoning: rec.reasoning,
          matchScore: rec.matchScore || 0,
          relevanceBreakdown: rec.relevanceBreakdown,
        }))
        // Sort by match score (highest first) - intelligent ranking
        .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

      console.log('Processed recommendations:', recommendations.length);
      
      // Return AI recommendations only (no fallback)
      return recommendations;
    } catch (error) {
      console.error('Error getting AI gift recommendations:', error);
      // Return empty array instead of fallback - only show AI results
      return [];
    }
  },

  /**
   * Get gift recommendations using traditional parameters (backward compatibility)
   */
  async getGiftRecommendationsByParams(
    occasionType: string,
    budget: number,
    recipientAge?: number,
    recipientGender?: string,
    interests?: string[]
  ): Promise<GiftRecommendation[]> {
    // Convert to person description format for NLP analysis
    const personDescription = `Person details:
${recipientAge ? `Age: ${recipientAge}` : ''}
${recipientGender ? `Gender: ${recipientGender}` : ''}
${interests && interests.length > 0 ? `Interests: ${interests.join(', ')}` : ''}
Occasion: ${occasionType}`;

    return this.getGiftRecommendations(personDescription, {
      occasionType,
      budget,
      recipientAge,
      recipientGender,
      interests,
    });
  },

  /**
   * Get NLP analysis of person description
   */
  async analyzePersonDescription(
    personDescription: string,
    context?: {
      occasionType?: string;
      budget?: number;
      recipientAge?: number;
      recipientGender?: string;
      relationship?: string;
    }
  ): Promise<NLPAnalysis | null> {
    try {
      const aiResult = await generateGiftRecommendations(personDescription, context);
      
      // Check if this is an error response
      const isError = aiResult.summary?.includes('apologize') || 
                      aiResult.summary?.includes('error') ||
                      aiResult.summary?.includes('could not generate');
      
      if (isError) {
        console.warn('Received error in analysis, skipping:', aiResult.summary);
        return null;
      }
      
      // Extract NLP analysis from response if available
      if (aiResult.analysis) {
        return {
          extractedEntities: aiResult.analysis.extractedEntities || {
            interests: [],
            personalityTraits: [],
          },
          semanticInsights: aiResult.analysis.semanticInsights || aiResult.summary,
        };
      }
      
      // Only return analysis if we have structured data from AI
      return null;
    } catch (error) {
      console.error('Error analyzing person description:', error);
      return null;
    }
  },

  /**
   * Helper function to determine age group
   */
  getAgeGroup(age: number): string {
    if (age < 13) return 'child';
    if (age < 20) return 'teen';
    if (age < 35) return 'young adult';
    if (age < 60) return 'adult';
    return 'senior';
  },

  /**
   * Search gifts by query - uses AI to generate recommendations
   */
  async searchGifts(query: string, budget?: number): Promise<GiftRecommendation[]> {
    // Use AI to generate recommendations based on search query
    try {
      const personDescription = `Looking for gifts related to: ${query}`;
      return await this.getGiftRecommendations(personDescription, {
        budget: budget,
        occasionType: 'general',
      });
    } catch (error) {
      console.error('Error searching gifts:', error);
      // Return empty array - only show AI results
      return [];
    }
  },

  /**
   * Get gift by ID (for Indigifts API integration)
   */
  async getGiftById(giftId: string): Promise<GiftRecommendation | null> {
    // In production, fetch from Indigifts API
    return null;
  },

  /**
   * Track gift selection for AI learning
   */
  async trackGiftSelection(userId: string, giftId: string, occasionType: string) {
    // Track for preference learning
    console.log('Gift selected:', { userId, giftId, occasionType });
  },

  /**
   * Get NLP-based gift recommendations using the 7-step pipeline
   * This is the primary method for natural language gift queries
   * Returns structured JSON output as per the NLP recommendation engine spec
   */
  async getNLPRecommendations(userInput: string): Promise<RecommendationOutput> {
    return nlpRecommendationEngine.processInput(userInput);
  },

  /**
   * Get NLP-based recommendations as formatted JSON string
   * Useful for API responses that need strict JSON format
   */
  async getNLPRecommendationsJSON(userInput: string): Promise<string> {
    const output = await nlpRecommendationEngine.processInput(userInput);
    return JSON.stringify({
      intent: output.intent,
      extracted_features: output.extracted_features,
      recommendations: output.recommendations.map(r => ({
        product_name: r.product_name,
        category: r.category,
        price_range: r.price_range,
        reason: r.reason,
        ...(r.personalization_note && { personalization_note: r.personalization_note }),
      })),
    }, null, 2);
  },

  /**
   * Hybrid NLP + ML recommendations
   * Combines NLP entity extraction with collaborative filtering for best results
   */
  async getHybridNLPRecommendations(
    userId: string,
    userInput: string
  ): Promise<{
    nlpOutput: RecommendationOutput;
    giftRecommendations: GiftRecommendation[];
  }> {
    // Step 1: Get NLP-based recommendations
    const nlpOutput = await this.getNLPRecommendations(userInput);
    
    // Step 2: Convert to context for ML-enhanced recommendations
    const context = {
      occasionType: nlpOutput.extracted_features.occasion,
      budget: this.parseBudgetToNumber(nlpOutput.extracted_features.budget),
      relationship: nlpOutput.extracted_features.recipient,
      interests: nlpOutput.extracted_features.interests,
    };
    
    // Step 3: Build a description from extracted features for ML enhancement
    const personDescription = this.buildDescriptionFromFeatures(nlpOutput.extracted_features);
    
    // Step 4: Get ML-enhanced recommendations
    const giftRecommendations = await this.getMLEnhancedRecommendations(
      userId,
      personDescription,
      context
    );
    
    return {
      nlpOutput,
      giftRecommendations,
    };
  },

  /**
   * Parse budget string to number
   */
  parseBudgetToNumber(budget: string): number {
    const budgetMap: Record<string, number> = {
      very_low: 500,
      low: 1000,
      medium: 3000,
      high: 7000,
      premium: 15000,
    };
    return budgetMap[budget] || 3000;
  },

  /**
   * Build natural language description from extracted features
   */
  buildDescriptionFromFeatures(features: ExtractedFeatures): string {
    const parts: string[] = [];
    
    if (features.recipient) {
      parts.push(`Gift for my ${features.recipient.replace('_', ' ')}`);
    }
    
    if (features.occasion) {
      parts.push(`for ${features.occasion.replace('_', ' ')}`);
    }
    
    if (features.interests.length > 0) {
      parts.push(`who loves ${features.interests.join(', ')}`);
    }
    
    if (features.emotion) {
      parts.push(`looking for something ${features.emotion}`);
    }
    
    if (features.budget) {
      parts.push(`budget: ${features.budget}`);
    }
    
    return parts.join(' ') || 'Looking for gift recommendations';
  },
};
