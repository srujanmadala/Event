import { generateGiftRecommendations } from './aiService';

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
};
