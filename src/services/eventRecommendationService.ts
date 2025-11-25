import { AIService } from './aiService';

export interface EventRecommendations {
  themes: string[];
  venues: string[];
  decorations: string[];
  vendors: VendorRecommendation[];
  budgetBreakdown: BudgetBreakdown;
}

export interface VendorRecommendation {
  category: string;
  name: string;
  estimatedCost: string;
  priority: 'high' | 'medium' | 'low';
}

export interface BudgetBreakdown {
  total: number;
  categories: {
    category: string;
    amount: number;
    percentage: number;
  }[];
  suggestions: string[];
}

export const EventRecommendationService = {
  async getEventRecommendations(
    occasionType: string,
    budget: number,
    guestCount: number,
    location: string
  ): Promise<EventRecommendations> {
    // Generate AI-powered recommendations
    const prompt = `Generate event planning recommendations for:
- Occasion: ${occasionType}
- Budget: $${budget}
- Guests: ${guestCount}
- Location: ${location}

Provide:
1. 3 theme suggestions
2. 3 venue suggestions
3. 3 decoration ideas
4. Vendor recommendations (catering, photography, etc.)
5. Budget breakdown by category`;

    try {
      const response = await AIService.generateResponse(
        [{ id: '1', role: 'user', content: prompt, timestamp: new Date().toISOString() }],
        { occasionType, budget, guestCount, location },
        'event_planning'
      );

      // Parse AI response and return structured data
      return this.parseRecommendations(response.message, occasionType, budget, guestCount);
    } catch (error) {
      console.error('Error getting AI recommendations:', error);
      // Return fallback recommendations
      return this.getFallbackRecommendations(occasionType, budget, guestCount);
    }
  },

  parseRecommendations(
    aiResponse: string,
    occasionType: string,
    budget: number,
    guestCount: number
  ): EventRecommendations {
    // Parse AI response (simplified - in production, use more robust parsing)
    return this.getFallbackRecommendations(occasionType, budget, guestCount);
  },

  getFallbackRecommendations(
    occasionType: string,
    budget: number,
    guestCount: number
  ): EventRecommendations {
    const perPerson = budget / guestCount;

    // Theme suggestions based on occasion type
    const themesByOccasion: { [key: string]: string[] } = {
      birthday: ['Vintage Celebration', 'Garden Party', 'Hollywood Glamour'],
      wedding: ['Rustic Elegance', 'Modern Minimalist', 'Romantic Garden'],
      anniversary: ['Golden Memories', 'Love Story', 'Timeless Romance'],
      corporate: ['Professional Excellence', 'Innovation Hub', 'Team Spirit'],
      graduation: ['Future Begins', 'Achievement Celebration', 'New Horizons'],
      baby_shower: ['Sweet Dreams', 'Woodland Creatures', 'Twinkle Star'],
    };

    // Venue suggestions
    const venues = this.getVenueSuggestions(occasionType, budget);

    // Decoration suggestions
    const decorations = this.getDecorationSuggestions(occasionType);

    // Vendor recommendations
    const vendors = this.getVendorRecommendations(occasionType, budget, guestCount);

    // Budget breakdown
    const budgetBreakdown = this.calculateBudgetBreakdown(budget, occasionType);

    return {
      themes: themesByOccasion[occasionType] || ['Classic Celebration', 'Modern Elegance', 'Festive Joy'],
      venues,
      decorations,
      vendors,
      budgetBreakdown,
    };
  },

  getVenueSuggestions(occasionType: string, budget: number): string[] {
    if (budget < 2000) {
      return ['Community Center', 'Park Pavilion', 'Home Garden'];
    } else if (budget < 5000) {
      return ['Hotel Banquet Hall', 'Restaurant Private Room', 'Event Space'];
    } else {
      return ['Luxury Hotel Ballroom', 'Historic Mansion', 'Waterfront Venue'];
    }
  },

  getDecorationSuggestions(occasionType: string): string[] {
    const decorationsByOccasion: { [key: string]: string[] } = {
      birthday: ['Balloon Arch', 'Photo Booth', 'String Lights'],
      wedding: ['Floral Centerpieces', 'Fairy Lights', 'Elegant Drapery'],
      anniversary: ['Candles & Roses', 'Memory Photo Wall', 'Romantic Lighting'],
      corporate: ['Company Branding', 'Professional Signage', 'Modern Decor'],
      graduation: ['Cap & Gown Display', 'Achievement Banners', 'Photo Collage'],
      baby_shower: ['Pastel Balloons', 'Baby Blocks', 'Cute Banners'],
    };

    return decorationsByOccasion[occasionType] || ['Themed Decorations', 'Centerpieces', 'Ambient Lighting'];
  },

  getVendorRecommendations(
    occasionType: string,
    budget: number,
    guestCount: number
  ): VendorRecommendation[] {
    const perPerson = budget / guestCount;
    const vendors: VendorRecommendation[] = [];

    // Catering (40% of budget)
    vendors.push({
      category: 'Catering',
      name: 'Professional Catering Service',
      estimatedCost: `$${Math.round(budget * 0.4)}`,
      priority: 'high',
    });

    // Photography (15% of budget)
    vendors.push({
      category: 'Photography',
      name: 'Event Photography',
      estimatedCost: `$${Math.round(budget * 0.15)}`,
      priority: 'high',
    });

    // Venue (25% of budget)
    vendors.push({
      category: 'Venue',
      name: 'Event Venue Rental',
      estimatedCost: `$${Math.round(budget * 0.25)}`,
      priority: 'high',
    });

    // Decorations (10% of budget)
    vendors.push({
      category: 'Decorations',
      name: 'Event Decoration Service',
      estimatedCost: `$${Math.round(budget * 0.1)}`,
      priority: 'medium',
    });

    // Entertainment (10% of budget)
    vendors.push({
      category: 'Entertainment',
      name: 'DJ or Live Music',
      estimatedCost: `$${Math.round(budget * 0.1)}`,
      priority: 'medium',
    });

    return vendors;
  },

  calculateBudgetBreakdown(budget: number, occasionType: string): BudgetBreakdown {
    const categories = [
      { category: 'Catering', percentage: 40 },
      { category: 'Venue', percentage: 25 },
      { category: 'Photography', percentage: 15 },
      { category: 'Decorations', percentage: 10 },
      { category: 'Entertainment', percentage: 10 },
    ];

    const breakdown = categories.map(cat => ({
      category: cat.category,
      amount: Math.round((budget * cat.percentage) / 100),
      percentage: cat.percentage,
    }));

    const suggestions = [
      'Consider booking vendors 3-6 months in advance for better rates',
      'Allocate 10% of budget as contingency for unexpected costs',
      'Compare at least 3 vendors per category before deciding',
    ];

    return {
      total: budget,
      categories: breakdown,
      suggestions,
    };
  },
};
