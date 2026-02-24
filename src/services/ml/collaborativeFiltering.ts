/**
 * Collaborative Filtering for Gift Recommendations
 * Uses user-item interaction matrix and cosine similarity
 */

export interface UserGiftInteraction {
  userId: string;
  giftId: string;
  interactionType: 'viewed' | 'purchased' | 'favorited' | 'rated';
  rating?: number; // 1-5
  timestamp: string;
}

export interface UserProfile {
  userId: string;
  preferences: {
    categories: string[];
    priceRange: { min: number; max: number };
    occasions: string[];
  };
  interactions: UserGiftInteraction[];
}

export class CollaborativeFilteringEngine {
  private userItemMatrix: Map<string, Map<string, number>> = new Map();
  private userSimilarityCache: Map<string, Map<string, number>> = new Map();

  /**
   * Build user-item interaction matrix from historical data
   */
  buildMatrix(interactions: UserGiftInteraction[]): void {
    this.userItemMatrix.clear();
    
    interactions.forEach(interaction => {
      if (!this.userItemMatrix.has(interaction.userId)) {
        this.userItemMatrix.set(interaction.userId, new Map());
      }
      
      const userInteractions = this.userItemMatrix.get(interaction.userId)!;
      
      // Weight different interaction types
      let score = 0;
      switch (interaction.interactionType) {
        case 'purchased':
          score = 5;
          break;
        case 'favorited':
          score = 4;
          break;
        case 'rated':
          score = interaction.rating || 3;
          break;
        case 'viewed':
          score = 1;
          break;
      }
      
      // Accumulate scores for the same item
      const currentScore = userInteractions.get(interaction.giftId) || 0;
      userInteractions.set(interaction.giftId, currentScore + score);
    });
  }

  /**
   * Calculate cosine similarity between two users
   */
  private calculateCosineSimilarity(userId1: string, userId2: string): number {
    const user1Items = this.userItemMatrix.get(userId1);
    const user2Items = this.userItemMatrix.get(userId2);
    
    if (!user1Items || !user2Items) return 0;
    
    // Find common items
    const commonItems = new Set<string>();
    user1Items.forEach((_, itemId) => {
      if (user2Items.has(itemId)) {
        commonItems.add(itemId);
      }
    });
    
    if (commonItems.size === 0) return 0;
    
    // Calculate dot product and magnitudes
    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;
    
    user1Items.forEach((score1, itemId) => {
      magnitude1 += score1 * score1;
      if (commonItems.has(itemId)) {
        const score2 = user2Items.get(itemId) || 0;
        dotProduct += score1 * score2;
      }
    });
    
    user2Items.forEach((score2) => {
      magnitude2 += score2 * score2;
    });
    
    if (magnitude1 === 0 || magnitude2 === 0) return 0;
    
    return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2));
  }

  /**
   * Find K most similar users to the target user
   */
  findSimilarUsers(userId: string, k: number = 10): Array<{ userId: string; similarity: number }> {
    // Check cache
    if (this.userSimilarityCache.has(userId)) {
      const cached = this.userSimilarityCache.get(userId)!;
      return Array.from(cached.entries())
        .map(([uid, similarity]) => ({ userId: uid, similarity }))
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, k);
    }
    
    const similarities: Array<{ userId: string; similarity: number }> = [];
    
    this.userItemMatrix.forEach((_, otherUserId) => {
      if (otherUserId !== userId) {
        const similarity = this.calculateCosineSimilarity(userId, otherUserId);
        if (similarity > 0) {
          similarities.push({ userId: otherUserId, similarity });
        }
      }
    });
    
    // Cache results
    const similarityMap = new Map<string, number>();
    similarities.forEach(s => similarityMap.set(s.userId, s.similarity));
    this.userSimilarityCache.set(userId, similarityMap);
    
    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, k);
  }

  /**
   * Predict user's interest in items they haven't interacted with
   * Using collaborative filtering
   */
  predictRatings(userId: string, candidateGiftIds: string[]): Map<string, number> {
    const predictions = new Map<string, number>();
    const userItems = this.userItemMatrix.get(userId);
    
    if (!userItems) {
      // New user - return neutral predictions
      candidateGiftIds.forEach(giftId => predictions.set(giftId, 0.5));
      return predictions;
    }
    
    // Find similar users
    const similarUsers = this.findSimilarUsers(userId, 10);
    
    if (similarUsers.length === 0) {
      candidateGiftIds.forEach(giftId => predictions.set(giftId, 0.5));
      return predictions;
    }
    
    // For each candidate gift, predict rating based on similar users
    candidateGiftIds.forEach(giftId => {
      // Skip if user already interacted with this gift
      if (userItems.has(giftId)) {
        predictions.set(giftId, userItems.get(giftId)! / 5); // Normalize to 0-1
        return;
      }
      
      let weightedSum = 0;
      let similaritySum = 0;
      
      similarUsers.forEach(({ userId: similarUserId, similarity }) => {
        const similarUserItems = this.userItemMatrix.get(similarUserId);
        if (similarUserItems && similarUserItems.has(giftId)) {
          weightedSum += similarity * similarUserItems.get(giftId)!;
          similaritySum += similarity;
        }
      });
      
      if (similaritySum > 0) {
        // Weighted average, normalized to 0-1 range
        predictions.set(giftId, (weightedSum / similaritySum) / 5);
      } else {
        predictions.set(giftId, 0.3); // Default low score for unknown items
      }
    });
    
    return predictions;
  }

  /**
   * Get gift recommendations for a user using collaborative filtering
   */
  getRecommendations(
    userId: string,
    allGifts: Array<{ id: string; [key: string]: any }>,
    count: number = 10
  ): Array<{ giftId: string; score: number }> {
    const candidateGiftIds = allGifts.map(g => g.id);
    const predictions = this.predictRatings(userId, candidateGiftIds);
    
    return Array.from(predictions.entries())
      .map(([giftId, score]) => ({ giftId, score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, count);
  }
}

/**
 * Content-Based Filtering for Gift Recommendations
 * Uses gift features and user preferences
 */
export interface GiftFeatures {
  id: string;
  name: string;
  category: string;
  priceRange: 'low' | 'medium' | 'high';
  occasion: string[];
  ageGroup: string[];
  gender: string[];
  tags: string[];
  description: string;
}

export class ContentBasedFilteringEngine {
  /**
   * Calculate similarity between user preferences and gift features
   */
  calculateContentSimilarity(
    userPreferences: {
      favoriteCategories: string[];
      priceRangePreference: 'low' | 'medium' | 'high';
      preferredOccasions: string[];
      searchHistory: string[];
    },
    gift: GiftFeatures
  ): number {
    let score = 0;
    let totalWeight = 0;
    
    // Category match (weight: 40%)
    const categoryWeight = 0.4;
    if (userPreferences.favoriteCategories.includes(gift.category)) {
      score += categoryWeight;
    }
    totalWeight += categoryWeight;
    
    // Price range match (weight: 20%)
    const priceWeight = 0.2;
    if (userPreferences.priceRangePreference === gift.priceRange) {
      score += priceWeight;
    }
    totalWeight += priceWeight;
    
    // Occasion match (weight: 30%)
    const occasionWeight = 0.3;
    const occasionMatches = gift.occasion.filter(occ => 
      userPreferences.preferredOccasions.includes(occ)
    ).length;
    if (occasionMatches > 0) {
      score += occasionWeight * (occasionMatches / gift.occasion.length);
    }
    totalWeight += occasionWeight;
    
    // Search history/tags match (weight: 10%)
    const tagWeight = 0.1;
    const tagMatches = gift.tags.filter(tag => 
      userPreferences.searchHistory.some(search => 
        search.toLowerCase().includes(tag.toLowerCase()) ||
        tag.toLowerCase().includes(search.toLowerCase())
      )
    ).length;
    if (tagMatches > 0 && gift.tags.length > 0) {
      score += tagWeight * (tagMatches / gift.tags.length);
    }
    totalWeight += tagWeight;
    
    return totalWeight > 0 ? score / totalWeight : 0;
  }

  /**
   * Get content-based recommendations
   */
  getRecommendations(
    userPreferences: any,
    allGifts: GiftFeatures[],
    count: number = 10
  ): Array<{ giftId: string; score: number }> {
    return allGifts
      .map(gift => ({
        giftId: gift.id,
        score: this.calculateContentSimilarity(userPreferences, gift),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, count);
  }
}

/**
 * Hybrid Recommendation Engine
 * Combines collaborative and content-based filtering
 */
export class HybridRecommendationEngine {
  private collaborativeEngine: CollaborativeFilteringEngine;
  private contentEngine: ContentBasedFilteringEngine;
  
  constructor() {
    this.collaborativeEngine = new CollaborativeFilteringEngine();
    this.contentEngine = new ContentBasedFilteringEngine();
  }
  
  /**
   * Train the collaborative filtering model
   */
  train(interactions: UserGiftInteraction[]): void {
    this.collaborativeEngine.buildMatrix(interactions);
  }
  
  /**
   * Get hybrid recommendations combining both approaches
   */
  getRecommendations(
    userId: string,
    userPreferences: any,
    allGifts: any[],
    options: {
      count?: number;
      collaborativeWeight?: number; // 0-1
      contentWeight?: number; // 0-1
    } = {}
  ): Array<{ giftId: string; score: number; source: string }> {
    const {
      count = 10,
      collaborativeWeight = 0.6,
      contentWeight = 0.4,
    } = options;
    
    // Get recommendations from both engines
    const collaborativeRecs = this.collaborativeEngine.getRecommendations(userId, allGifts, count * 2);
    const contentRecs = this.contentEngine.getRecommendations(userPreferences, allGifts, count * 2);
    
    // Combine scores using weighted average
    const combinedScores = new Map<string, { score: number; sources: string[] }>();
    
    collaborativeRecs.forEach(rec => {
      combinedScores.set(rec.giftId, {
        score: rec.score * collaborativeWeight,
        sources: ['collaborative'],
      });
    });
    
    contentRecs.forEach(rec => {
      const existing = combinedScores.get(rec.giftId);
      if (existing) {
        existing.score += rec.score * contentWeight;
        existing.sources.push('content');
      } else {
        combinedScores.set(rec.giftId, {
          score: rec.score * contentWeight,
          sources: ['content'],
        });
      }
    });
    
    // Sort and return top recommendations
    return Array.from(combinedScores.entries())
      .map(([giftId, data]) => ({
        giftId,
        score: data.score,
        source: data.sources.join('+'),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, count);
  }
}
