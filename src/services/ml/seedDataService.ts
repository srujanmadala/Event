/**
 * ML Seed Data Service
 * Generates realistic seed data for ML models to train on
 * Used for development and to bootstrap the recommendation system
 */

import { supabase } from '../../../lib/supabase';
import { UserGiftInteraction } from './collaborativeFiltering';

// Sample gift categories and their typical users
const GIFT_CATEGORIES = [
  'electronics',
  'fashion',
  'home_decor',
  'experiences',
  'personalized',
  'wellness',
  'food_gourmet',
  'books_stationery',
  'toys_games',
  'jewelry',
];

const OCCASIONS = [
  'birthday',
  'anniversary',
  'wedding',
  'graduation',
  'baby_shower',
  'housewarming',
  'corporate',
  'holiday',
  'valentines',
  'mothers_day',
  'fathers_day',
];

const PRICE_RANGES = ['low', 'medium', 'high'] as const;

// User persona definitions for realistic data generation
interface UserPersona {
  id: string;
  preferredCategories: string[];
  preferredPriceRange: typeof PRICE_RANGES[number];
  preferredOccasions: string[];
  activityLevel: 'low' | 'medium' | 'high';
}

const USER_PERSONAS: UserPersona[] = [
  {
    id: 'tech_enthusiast',
    preferredCategories: ['electronics', 'experiences', 'books_stationery'],
    preferredPriceRange: 'high',
    preferredOccasions: ['birthday', 'corporate', 'graduation'],
    activityLevel: 'high',
  },
  {
    id: 'budget_conscious',
    preferredCategories: ['personalized', 'food_gourmet', 'home_decor'],
    preferredPriceRange: 'low',
    preferredOccasions: ['birthday', 'holiday', 'housewarming'],
    activityLevel: 'medium',
  },
  {
    id: 'luxury_shopper',
    preferredCategories: ['jewelry', 'fashion', 'wellness'],
    preferredPriceRange: 'high',
    preferredOccasions: ['anniversary', 'wedding', 'valentines'],
    activityLevel: 'medium',
  },
  {
    id: 'family_focused',
    preferredCategories: ['toys_games', 'personalized', 'experiences'],
    preferredPriceRange: 'medium',
    preferredOccasions: ['birthday', 'baby_shower', 'mothers_day', 'fathers_day'],
    activityLevel: 'high',
  },
  {
    id: 'minimalist',
    preferredCategories: ['experiences', 'wellness', 'food_gourmet'],
    preferredPriceRange: 'medium',
    preferredOccasions: ['birthday', 'anniversary'],
    activityLevel: 'low',
  },
];

class MLSeedDataService {
  private generatedGifts: Array<{
    id: string;
    category: string;
    priceRange: typeof PRICE_RANGES[number];
    occasions: string[];
    tags: string[];
  }> = [];

  /**
   * Generate sample gifts for testing
   */
  async generateSampleGifts(count: number = 100): Promise<void> {
    this.generatedGifts = [];

    for (let i = 0; i < count; i++) {
      const category = GIFT_CATEGORIES[Math.floor(Math.random() * GIFT_CATEGORIES.length)];
      const priceRange = PRICE_RANGES[Math.floor(Math.random() * PRICE_RANGES.length)];
      const numOccasions = Math.floor(Math.random() * 3) + 1;
      const occasions = this.shuffleArray([...OCCASIONS]).slice(0, numOccasions);

      const gift = {
        id: `gift_${i + 1}`,
        category,
        priceRange,
        occasions,
        tags: this.generateTags(category),
      };

      this.generatedGifts.push(gift);
    }

    // Try to insert into database
    try {
      const giftsToInsert = this.generatedGifts.map((g, idx) => ({
        id: g.id,
        name: `Sample Gift ${idx + 1}`,
        description: `A wonderful ${g.category} gift`,
        category: g.category,
        price_range: g.priceRange,
        occasions: g.occasions,
        tags: g.tags,
        price: this.getPriceFromRange(g.priceRange),
        image_url: null,
        created_at: new Date().toISOString(),
      }));

      const { error } = await supabase
        .from('gifts')
        .upsert(giftsToInsert, { onConflict: 'id' });

      if (error) {
        console.warn('Could not insert gifts to database:', error.message);
      }
    } catch (error) {
      console.warn('Database insertion skipped:', error);
    }
  }

  /**
   * Generate realistic user interactions based on personas
   */
  async generateUserInteractions(
    userIds: string[],
    options: {
      interactionsPerUser?: { min: number; max: number };
      includeRatings?: boolean;
      includePurchases?: boolean;
    } = {}
  ): Promise<UserGiftInteraction[]> {
    const {
      interactionsPerUser = { min: 10, max: 50 },
      includeRatings = true,
      includePurchases = true,
    } = options;

    // Ensure we have generated gifts
    if (this.generatedGifts.length === 0) {
      await this.generateSampleGifts(100);
    }

    const interactions: UserGiftInteraction[] = [];
    const now = new Date();

    for (const userId of userIds) {
      // Assign a random persona to this user
      const persona = USER_PERSONAS[Math.floor(Math.random() * USER_PERSONAS.length)];
      
      // Determine number of interactions based on persona activity level
      let numInteractions: number;
      switch (persona.activityLevel) {
        case 'high':
          numInteractions = Math.floor(Math.random() * (interactionsPerUser.max - 30)) + 30;
          break;
        case 'medium':
          numInteractions = Math.floor(Math.random() * 20) + 15;
          break;
        case 'low':
          numInteractions = Math.floor(Math.random() * 10) + interactionsPerUser.min;
          break;
      }

      // Generate interactions with preference bias
      const userInteractionGifts = new Set<string>();

      for (let i = 0; i < numInteractions; i++) {
        // Select gift with preference bias
        const gift = this.selectGiftWithBias(persona);
        
        // Avoid too many duplicate interactions
        if (userInteractionGifts.has(gift.id) && Math.random() > 0.3) {
          continue;
        }
        userInteractionGifts.add(gift.id);

        // Generate interaction type with realistic distribution
        const interactionType = this.selectInteractionType(includePurchases);
        
        // Generate timestamp (spread over last 90 days)
        const daysAgo = Math.floor(Math.random() * 90);
        const timestamp = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

        const interaction: UserGiftInteraction = {
          userId,
          giftId: gift.id,
          interactionType,
          timestamp: timestamp.toISOString(),
        };

        // Add rating for rated interactions
        if (interactionType === 'rated' && includeRatings) {
          // Higher ratings for preferred categories
          const isPreferred = persona.preferredCategories.includes(gift.category);
          interaction.rating = isPreferred
            ? Math.floor(Math.random() * 2) + 4 // 4-5 for preferred
            : Math.floor(Math.random() * 3) + 2; // 2-4 for others
        }

        interactions.push(interaction);
      }
    }

    return interactions;
  }

  /**
   * Seed the database with generated interactions
   */
  async seedDatabase(
    userIds: string[],
    options?: {
      clearExisting?: boolean;
      interactionsPerUser?: { min: number; max: number };
    }
  ): Promise<{ success: boolean; count: number; error?: string }> {
    const { clearExisting = false, interactionsPerUser } = options || {};

    try {
      // Clear existing data if requested
      if (clearExisting) {
        await supabase.from('gift_interactions').delete().neq('user_id', '');
      }

      // Generate sample gifts first
      await this.generateSampleGifts(100);

      // Generate interactions
      const interactions = await this.generateUserInteractions(userIds, {
        interactionsPerUser,
        includeRatings: true,
        includePurchases: true,
      });

      // Insert interactions in batches
      const batchSize = 100;
      for (let i = 0; i < interactions.length; i += batchSize) {
        const batch = interactions.slice(i, i + batchSize);
        
        const records = batch.map((interaction) => ({
          user_id: interaction.userId,
          gift_id: interaction.giftId,
          interaction_type: interaction.interactionType,
          rating: interaction.rating || null,
          created_at: interaction.timestamp,
        }));

        const { error } = await supabase
          .from('gift_interactions')
          .upsert(records, {
            onConflict: 'user_id,gift_id,interaction_type',
          });

        if (error) {
          console.error('Error inserting batch:', error);
        }
      }

      return { success: true, count: interactions.length };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error seeding database:', errorMessage);
      return { success: false, count: 0, error: errorMessage };
    }
  }

  /**
   * Generate mock interactions for testing without database
   */
  generateMockInteractions(numUsers: number = 50, numGifts: number = 100): UserGiftInteraction[] {
    // Generate mock user IDs
    const userIds = Array.from({ length: numUsers }, (_, i) => `user_${i + 1}`);
    
    // Generate gifts
    this.generatedGifts = Array.from({ length: numGifts }, (_, i) => ({
      id: `gift_${i + 1}`,
      category: GIFT_CATEGORIES[Math.floor(Math.random() * GIFT_CATEGORIES.length)],
      priceRange: PRICE_RANGES[Math.floor(Math.random() * PRICE_RANGES.length)],
      occasions: [OCCASIONS[Math.floor(Math.random() * OCCASIONS.length)]],
      tags: [],
    }));

    const interactions: UserGiftInteraction[] = [];
    const now = new Date();

    userIds.forEach((userId) => {
      const persona = USER_PERSONAS[Math.floor(Math.random() * USER_PERSONAS.length)];
      const numInteractions = Math.floor(Math.random() * 30) + 10;

      for (let i = 0; i < numInteractions; i++) {
        const gift = this.selectGiftWithBias(persona);
        const interactionType = this.selectInteractionType(true);
        const daysAgo = Math.floor(Math.random() * 90);

        interactions.push({
          userId,
          giftId: gift.id,
          interactionType,
          rating: interactionType === 'rated' ? Math.floor(Math.random() * 5) + 1 : undefined,
          timestamp: new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString(),
        });
      }
    });

    return interactions;
  }

  // Helper methods

  private selectGiftWithBias(persona: UserPersona): typeof this.generatedGifts[0] {
    // 70% chance to select from preferred categories
    if (Math.random() < 0.7) {
      const preferredGifts = this.generatedGifts.filter(
        (g) => persona.preferredCategories.includes(g.category)
      );
      if (preferredGifts.length > 0) {
        return preferredGifts[Math.floor(Math.random() * preferredGifts.length)];
      }
    }
    return this.generatedGifts[Math.floor(Math.random() * this.generatedGifts.length)];
  }

  private selectInteractionType(includePurchases: boolean): UserGiftInteraction['interactionType'] {
    const rand = Math.random();
    // Realistic distribution: views are most common, purchases least common
    if (rand < 0.60) return 'viewed';
    if (rand < 0.80) return 'favorited';
    if (rand < 0.92) return 'rated';
    if (includePurchases) return 'purchased';
    return 'viewed';
  }

  private generateTags(category: string): string[] {
    const tagsByCategory: Record<string, string[]> = {
      electronics: ['gadget', 'tech', 'innovative', 'modern', 'useful'],
      fashion: ['stylish', 'trendy', 'elegant', 'casual', 'designer'],
      home_decor: ['cozy', 'aesthetic', 'modern', 'vintage', 'minimal'],
      experiences: ['adventure', 'relaxing', 'memorable', 'unique', 'fun'],
      personalized: ['custom', 'unique', 'sentimental', 'thoughtful', 'handmade'],
      wellness: ['relaxing', 'healthy', 'self-care', 'natural', 'organic'],
      food_gourmet: ['delicious', 'gourmet', 'artisan', 'organic', 'specialty'],
      books_stationery: ['educational', 'creative', 'inspiring', 'practical', 'aesthetic'],
      toys_games: ['fun', 'educational', 'interactive', 'creative', 'classic'],
      jewelry: ['elegant', 'precious', 'timeless', 'handcrafted', 'luxury'],
    };

    const categoryTags = tagsByCategory[category] || ['gift', 'special'];
    const numTags = Math.floor(Math.random() * 3) + 2;
    return this.shuffleArray([...categoryTags]).slice(0, numTags);
  }

  private getPriceFromRange(range: typeof PRICE_RANGES[number]): number {
    switch (range) {
      case 'low':
        return Math.floor(Math.random() * 500) + 100;
      case 'medium':
        return Math.floor(Math.random() * 2000) + 500;
      case 'high':
        return Math.floor(Math.random() * 8000) + 2000;
    }
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

export const mlSeedDataService = new MLSeedDataService();
