/**
 * ML Feedback Service
 * Tracks user feedback on recommendations to improve ML models over time
 * Implements feedback loops for continuous learning
 */

import { supabase } from '../../../lib/supabase';

export type FeedbackType = 
  | 'accepted'      // User accepted the recommendation
  | 'rejected'      // User explicitly rejected
  | 'ignored'       // User didn't interact
  | 'modified'      // User accepted but modified
  | 'rated';        // User provided explicit rating

export interface RecommendationFeedback {
  userId: string;
  recommendationType: 'gift' | 'vendor' | 'budget' | 'event_plan' | 'reminder';
  recommendationId: string;
  feedbackType: FeedbackType;
  rating?: number; // 1-5 if rated
  context?: {
    originalScore?: number;
    position?: number; // Position in recommendation list
    timeTaken?: number; // ms to decide
    modificationDetails?: string;
    timestamp?: number;
  };
}

export interface ModelWeights {
  giftRecommendation: {
    collaborative: number;
    content: number;
    nlp: number;
  };
  vendorRanking: {
    sentiment: number;
    popularity: number;
    context: number;
    reliability: number;
    price: number;
    location: number;
    availability: number;
  };
  budgetPrediction: {
    historicalData: number;
    seasonality: number;
    location: number;
    marketConditions: number;
  };
}

class MLFeedbackService {
  private feedbackBuffer: RecommendationFeedback[] = [];
  private readonly BUFFER_SIZE = 50;
  private readonly FLUSH_INTERVAL = 30000; // 30 seconds
  private flushTimer: NodeJS.Timeout | null = null;

  // Current model weights (can be adjusted based on feedback)
  private modelWeights: ModelWeights = {
    giftRecommendation: {
      collaborative: 0.4,
      content: 0.3,
      nlp: 0.3,
    },
    vendorRanking: {
      sentiment: 0.20,
      popularity: 0.10,
      context: 0.20,
      reliability: 0.20,
      price: 0.15,
      location: 0.10,
      availability: 0.05,
    },
    budgetPrediction: {
      historicalData: 0.40,
      seasonality: 0.20,
      location: 0.25,
      marketConditions: 0.15,
    },
  };

  /**
   * Record feedback for a recommendation
   */
  async recordFeedback(feedback: RecommendationFeedback): Promise<void> {
    this.feedbackBuffer.push({
      ...feedback,
      context: {
        ...feedback.context,
        timestamp: Date.now(),
      },
    });

    // Flush if buffer is full
    if (this.feedbackBuffer.length >= this.BUFFER_SIZE) {
      await this.flushFeedback();
    } else if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flushFeedback(), this.FLUSH_INTERVAL);
    }
  }

  /**
   * Record when user accepts a recommendation
   */
  async recordAcceptance(
    userId: string,
    recommendationType: RecommendationFeedback['recommendationType'],
    recommendationId: string,
    context?: RecommendationFeedback['context']
  ): Promise<void> {
    await this.recordFeedback({
      userId,
      recommendationType,
      recommendationId,
      feedbackType: 'accepted',
      context,
    });
  }

  /**
   * Record when user rejects a recommendation
   */
  async recordRejection(
    userId: string,
    recommendationType: RecommendationFeedback['recommendationType'],
    recommendationId: string,
    context?: RecommendationFeedback['context']
  ): Promise<void> {
    await this.recordFeedback({
      userId,
      recommendationType,
      recommendationId,
      feedbackType: 'rejected',
      context,
    });
  }

  /**
   * Record explicit rating
   */
  async recordRating(
    userId: string,
    recommendationType: RecommendationFeedback['recommendationType'],
    recommendationId: string,
    rating: number
  ): Promise<void> {
    await this.recordFeedback({
      userId,
      recommendationType,
      recommendationId,
      feedbackType: 'rated',
      rating: Math.max(1, Math.min(5, rating)), // Clamp to 1-5
    });
  }

  /**
   * Flush feedback buffer to database
   */
  private async flushFeedback(): Promise<void> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.feedbackBuffer.length === 0) return;

    const feedbackToFlush = [...this.feedbackBuffer];
    this.feedbackBuffer = [];

    try {
      if (!supabase) return;

      const records = feedbackToFlush.map((f) => ({
        user_id: f.userId,
        recommendation_type: f.recommendationType,
        recommendation_id: f.recommendationId,
        feedback_type: f.feedbackType,
        rating: f.rating || null,
        context: f.context || {},
        created_at: new Date().toISOString(),
      }));

      const { error } = await supabase
        .from('ml_feedback')
        .insert(records);

      if (error) {
        console.error('Error flushing feedback:', error);
        // Re-add to buffer for retry
        this.feedbackBuffer = [...feedbackToFlush, ...this.feedbackBuffer];
      }
    } catch (error) {
      console.error('Error flushing feedback:', error);
      this.feedbackBuffer = [...feedbackToFlush, ...this.feedbackBuffer];
    }
  }

  /**
   * Analyze feedback to calculate acceptance rates
   */
  async getAcceptanceRates(
    recommendationType?: RecommendationFeedback['recommendationType'],
    timeRangeHours: number = 168 // Last week
  ): Promise<{
    overall: number;
    byType: Record<string, number>;
    byPosition: Record<number, number>;
  }> {
    try {
      if (!supabase) {
        return { overall: 0.5, byType: {}, byPosition: {} };
      }

      const since = new Date(Date.now() - timeRangeHours * 60 * 60 * 1000).toISOString();

      let query = supabase
        .from('ml_feedback')
        .select('*')
        .gte('created_at', since);

      if (recommendationType) {
        query = query.eq('recommendation_type', recommendationType);
      }

      const { data: feedback, error } = await query;

      if (error || !feedback) {
        return { overall: 0.5, byType: {}, byPosition: {} };
      }

      // Calculate overall acceptance rate
      const accepted = feedback.filter((f: any) => f.feedback_type === 'accepted').length;
      const total = feedback.length;
      const overall = total > 0 ? accepted / total : 0.5;

      // Calculate by type
      const byType: Record<string, number> = {};
      const typeGroups: Record<string, any[]> = {};
      
      feedback.forEach((f: any) => {
        if (!typeGroups[f.recommendation_type]) {
          typeGroups[f.recommendation_type] = [];
        }
        typeGroups[f.recommendation_type].push(f);
      });

      Object.entries(typeGroups).forEach(([type, items]) => {
        const typeAccepted = items.filter((i) => i.feedback_type === 'accepted').length;
        byType[type] = items.length > 0 ? typeAccepted / items.length : 0.5;
      });

      // Calculate by position
      const byPosition: Record<number, number> = {};
      const positionGroups: Record<number, any[]> = {};

      feedback.forEach((f: any) => {
        const pos = f.context?.position;
        if (pos !== undefined) {
          if (!positionGroups[pos]) {
            positionGroups[pos] = [];
          }
          positionGroups[pos].push(f);
        }
      });

      Object.entries(positionGroups).forEach(([pos, items]) => {
        const posAccepted = items.filter((i) => i.feedback_type === 'accepted').length;
        byPosition[parseInt(pos)] = items.length > 0 ? posAccepted / items.length : 0.5;
      });

      return { overall, byType, byPosition };
    } catch (error) {
      console.error('Error getting acceptance rates:', error);
      return { overall: 0.5, byType: {}, byPosition: {} };
    }
  }

  /**
   * Update model weights based on feedback
   * Uses a simple online learning approach
   */
  async updateModelWeights(): Promise<{ updated: boolean; newWeights: ModelWeights }> {
    try {
      const rates = await this.getAcceptanceRates();
      
      // Adjust weights based on acceptance rates
      // If acceptance rate is high, keep weights; if low, adjust towards baseline
      const learningRate = 0.1;
      const targetAcceptance = 0.6;

      // Gift recommendation weights
      if (rates.byType['gift']) {
        const delta = (rates.byType['gift'] - targetAcceptance) * learningRate;
        // Boost collaborative if acceptance is low (more personalization)
        this.modelWeights.giftRecommendation.collaborative = Math.max(0.2, Math.min(0.6,
          this.modelWeights.giftRecommendation.collaborative + delta
        ));
        // Normalize weights to sum to 1
        this.normalizeWeights('giftRecommendation');
      }

      // Vendor ranking weights
      if (rates.byType['vendor']) {
        const delta = (rates.byType['vendor'] - targetAcceptance) * learningRate;
        // If acceptance is low, increase reliability weight
        if (delta < 0) {
          this.modelWeights.vendorRanking.reliability = Math.max(0.1, Math.min(0.4,
            this.modelWeights.vendorRanking.reliability - delta
          ));
          this.normalizeWeights('vendorRanking');
        }
      }

      // Store updated weights
      if (supabase) {
        await supabase.from('ml_model_weights').upsert({
          id: 'current',
          weights: this.modelWeights,
          updated_at: new Date().toISOString(),
          acceptance_rates: rates,
        }, { onConflict: 'id' });
      }

      return { updated: true, newWeights: { ...this.modelWeights } };
    } catch (error) {
      console.error('Error updating model weights:', error);
      return { updated: false, newWeights: this.modelWeights };
    }
  }

  /**
   * Normalize weights to sum to 1
   */
  private normalizeWeights(category: keyof ModelWeights): void {
    const weights = this.modelWeights[category] as Record<string, number>;
    const sum = Object.values(weights).reduce((a, b) => a + b, 0);
    
    if (sum > 0) {
      Object.keys(weights).forEach((key) => {
        weights[key] = weights[key] / sum;
      });
    }
  }

  /**
   * Get current model weights
   */
  async getCurrentWeights(): Promise<ModelWeights> {
    try {
      if (supabase) {
        const { data } = await supabase
          .from('ml_model_weights')
          .select('weights')
          .eq('id', 'current')
          .single();

        if (data?.weights) {
          this.modelWeights = data.weights;
        }
      }
    } catch (error) {
      // Use default weights
    }

    return { ...this.modelWeights };
  }

  /**
   * Get feedback summary for a specific user
   */
  async getUserFeedbackSummary(userId: string): Promise<{
    totalFeedback: number;
    acceptanceRate: number;
    avgRating: number;
    preferredTypes: string[];
  }> {
    try {
      if (!supabase) {
        return {
          totalFeedback: 0,
          acceptanceRate: 0.5,
          avgRating: 0,
          preferredTypes: [],
        };
      }

      const { data: feedback } = await supabase
        .from('ml_feedback')
        .select('*')
        .eq('user_id', userId);

      if (!feedback || feedback.length === 0) {
        return {
          totalFeedback: 0,
          acceptanceRate: 0.5,
          avgRating: 0,
          preferredTypes: [],
        };
      }

      const accepted = feedback.filter((f: any) => f.feedback_type === 'accepted').length;
      const rated = feedback.filter((f: any) => f.feedback_type === 'rated' && f.rating);
      const avgRating = rated.length > 0
        ? rated.reduce((sum: number, f: any) => sum + f.rating, 0) / rated.length
        : 0;

      // Find preferred types based on acceptance
      const typeAcceptance: Record<string, { accepted: number; total: number }> = {};
      feedback.forEach((f: any) => {
        if (!typeAcceptance[f.recommendation_type]) {
          typeAcceptance[f.recommendation_type] = { accepted: 0, total: 0 };
        }
        typeAcceptance[f.recommendation_type].total++;
        if (f.feedback_type === 'accepted') {
          typeAcceptance[f.recommendation_type].accepted++;
        }
      });

      const preferredTypes = Object.entries(typeAcceptance)
        .filter(([_, stats]) => stats.total >= 3 && stats.accepted / stats.total > 0.6)
        .map(([type]) => type);

      return {
        totalFeedback: feedback.length,
        acceptanceRate: accepted / feedback.length,
        avgRating,
        preferredTypes,
      };
    } catch (error) {
      console.error('Error getting user feedback summary:', error);
      return {
        totalFeedback: 0,
        acceptanceRate: 0.5,
        avgRating: 0,
        preferredTypes: [],
      };
    }
  }

  /**
   * Force flush pending feedback
   */
  async forceFlush(): Promise<void> {
    await this.flushFeedback();
  }
}

export const mlFeedbackService = new MLFeedbackService();
