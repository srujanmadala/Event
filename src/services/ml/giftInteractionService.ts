/**
 * Gift Interaction Tracking Service
 * Tracks user interactions with gifts and maintains the gift_interactions table
 * for collaborative filtering training data
 */

import { supabase } from '../../../lib/supabase';
import { UserGiftInteraction } from './collaborativeFiltering';

export type InteractionType = 'viewed' | 'purchased' | 'favorited' | 'rated';

export interface GiftInteractionInput {
  giftId: string;
  interactionType: InteractionType;
  rating?: number;
  metadata?: Record<string, any>;
}

class GiftInteractionService {
  private pendingInteractions: GiftInteractionInput[] = [];
  private flushTimer: NodeJS.Timeout | null = null;
  private readonly FLUSH_INTERVAL = 5000; // 5 seconds
  private readonly BATCH_SIZE = 20;

  /**
   * Track a user interaction with a gift
   * Batches interactions for efficiency
   */
  async trackInteraction(
    userId: string,
    interaction: GiftInteractionInput
  ): Promise<void> {
    this.pendingInteractions.push(interaction);

    // Flush immediately if batch size reached
    if (this.pendingInteractions.length >= this.BATCH_SIZE) {
      await this.flushInteractions(userId);
    } else if (!this.flushTimer) {
      // Schedule a flush
      this.flushTimer = setTimeout(async () => {
        await this.flushInteractions(userId);
      }, this.FLUSH_INTERVAL);
    }
  }

  /**
   * Track a gift view
   */
  async trackView(userId: string, giftId: string, metadata?: Record<string, any>): Promise<void> {
    await this.trackInteraction(userId, {
      giftId,
      interactionType: 'viewed',
      metadata: {
        ...metadata,
        viewDuration: metadata?.viewDuration || 0,
      },
    });
  }

  /**
   * Track a gift being favorited
   */
  async trackFavorite(userId: string, giftId: string, isFavorited: boolean = true): Promise<void> {
    if (isFavorited) {
      await this.trackInteraction(userId, {
        giftId,
        interactionType: 'favorited',
      });
    } else {
      // Remove favorite - decrease score
      await this.removeInteraction(userId, giftId, 'favorited');
    }
  }

  /**
   * Track a gift purchase
   */
  async trackPurchase(userId: string, giftId: string, metadata?: Record<string, any>): Promise<void> {
    await this.trackInteraction(userId, {
      giftId,
      interactionType: 'purchased',
      metadata: {
        ...metadata,
        purchaseDate: new Date().toISOString(),
      },
    });
  }

  /**
   * Track a gift rating
   */
  async trackRating(userId: string, giftId: string, rating: number): Promise<void> {
    if (rating < 1 || rating > 5) {
      console.warn('Rating must be between 1 and 5');
      return;
    }

    await this.trackInteraction(userId, {
      giftId,
      interactionType: 'rated',
      rating,
    });
  }

  /**
   * Remove a specific interaction (for unfavoriting, etc.)
   */
  private async removeInteraction(
    userId: string,
    giftId: string,
    interactionType: InteractionType
  ): Promise<void> {
    try {
      await supabase
        .from('gift_interactions')
        .delete()
        .eq('user_id', userId)
        .eq('gift_id', giftId)
        .eq('interaction_type', interactionType);
    } catch (error) {
      console.error('Error removing interaction:', error);
    }
  }

  /**
   * Flush pending interactions to database
   */
  private async flushInteractions(userId: string): Promise<void> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.pendingInteractions.length === 0) return;

    const interactions = [...this.pendingInteractions];
    this.pendingInteractions = [];

    try {
      const records = interactions.map((interaction) => ({
        user_id: userId,
        gift_id: interaction.giftId,
        interaction_type: interaction.interactionType,
        rating: interaction.rating || null,
        metadata: interaction.metadata || {},
        created_at: new Date().toISOString(),
      }));

      const { error } = await supabase
        .from('gift_interactions')
        .upsert(records, {
          onConflict: 'user_id,gift_id,interaction_type',
          ignoreDuplicates: false,
        });

      if (error) {
        console.error('Error flushing interactions:', error);
        // Re-add failed interactions for retry
        this.pendingInteractions = [...interactions, ...this.pendingInteractions];
      }
    } catch (error) {
      console.error('Error flushing interactions:', error);
      this.pendingInteractions = [...interactions, ...this.pendingInteractions];
    }
  }

  /**
   * Get all interactions for a user
   */
  async getUserInteractions(userId: string): Promise<UserGiftInteraction[]> {
    try {
      const { data, error } = await supabase
        .from('gift_interactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map((row) => ({
        userId: row.user_id,
        giftId: row.gift_id,
        interactionType: row.interaction_type,
        rating: row.rating,
        timestamp: row.created_at,
      }));
    } catch (error) {
      console.error('Error getting user interactions:', error);
      return [];
    }
  }

  /**
   * Get all interactions for training (all users)
   */
  async getAllInteractions(): Promise<UserGiftInteraction[]> {
    try {
      const { data, error } = await supabase
        .from('gift_interactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10000); // Limit for performance

      if (error) throw error;

      return (data || []).map((row) => ({
        userId: row.user_id,
        giftId: row.gift_id,
        interactionType: row.interaction_type,
        rating: row.rating,
        timestamp: row.created_at,
      }));
    } catch (error) {
      console.error('Error getting all interactions:', error);
      return [];
    }
  }

  /**
   * Get interaction statistics for a user
   */
  async getInteractionStats(userId: string): Promise<{
    totalViews: number;
    totalFavorites: number;
    totalPurchases: number;
    totalRatings: number;
    averageRating: number;
    topCategories: string[];
  }> {
    try {
      const interactions = await this.getUserInteractions(userId);

      const stats = {
        totalViews: 0,
        totalFavorites: 0,
        totalPurchases: 0,
        totalRatings: 0,
        averageRating: 0,
        topCategories: [] as string[],
      };

      let ratingSum = 0;

      interactions.forEach((interaction) => {
        switch (interaction.interactionType) {
          case 'viewed':
            stats.totalViews++;
            break;
          case 'favorited':
            stats.totalFavorites++;
            break;
          case 'purchased':
            stats.totalPurchases++;
            break;
          case 'rated':
            stats.totalRatings++;
            if (interaction.rating) {
              ratingSum += interaction.rating;
            }
            break;
        }
      });

      if (stats.totalRatings > 0) {
        stats.averageRating = ratingSum / stats.totalRatings;
      }

      return stats;
    } catch (error) {
      console.error('Error getting interaction stats:', error);
      return {
        totalViews: 0,
        totalFavorites: 0,
        totalPurchases: 0,
        totalRatings: 0,
        averageRating: 0,
        topCategories: [],
      };
    }
  }

  /**
   * Force flush any pending interactions
   */
  async forceFlush(userId: string): Promise<void> {
    await this.flushInteractions(userId);
  }
}

export const giftInteractionService = new GiftInteractionService();
