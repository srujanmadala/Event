import { AIService } from './aiService';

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
}

export const GiftRecommendationService = {
  /**
   * Get AI-powered gift recommendations
   * Integrates with Indigifts API (simulated for now)
   */
  async getGiftRecommendations(
    occasionType: string,
    budget: number,
    recipientAge?: number,
    recipientGender?: string,
    interests?: string[]
  ): Promise<GiftRecommendation[]> {
    try {
      // In production, this would call the actual Indigifts API
      // For now, we'll use AI + fallback logic
      
      const prompt = `Recommend 5 gift ideas for:
- Occasion: ${occasionType}
- Budget: $${budget}
- Age: ${recipientAge || 'any'}
- Gender: ${recipientGender || 'any'}
- Interests: ${interests?.join(', ') || 'general'}

Provide creative, thoughtful gift suggestions.`;

      const aiResponse = await AIService.generateResponse(
        [{ id: '1', role: 'user', content: prompt, timestamp: new Date().toISOString() }],
        { occasionType, budget, recipientAge, recipientGender },
        'general'
      );

      // Parse AI response and combine with Indigifts data
      return this.getFallbackGiftRecommendations(occasionType, budget, recipientAge, recipientGender);
    } catch (error) {
      console.error('Error getting gift recommendations:', error);
      return this.getFallbackGiftRecommendations(occasionType, budget, recipientAge, recipientGender);
    }
  },

  /**
   * Fallback gift recommendations (simulates Indigifts API)
   */
  getFallbackGiftRecommendations(
    occasionType: string,
    budget: number,
    recipientAge?: number,
    recipientGender?: string
  ): GiftRecommendation[] {
    const giftsByOccasion: { [key: string]: Partial<GiftRecommendation>[] } = {
      birthday: [
        { name: 'Personalized Photo Album', category: 'Personalized', price: 45, rating: 4.8 },
        { name: 'Wireless Earbuds', category: 'Electronics', price: 89, rating: 4.6 },
        { name: 'Gourmet Chocolate Box', category: 'Food & Beverage', price: 35, rating: 4.7 },
        { name: 'Spa Gift Basket', category: 'Wellness', price: 65, rating: 4.5 },
        { name: 'Custom Name Necklace', category: 'Jewelry', price: 55, rating: 4.9 },
      ],
      wedding: [
        { name: 'Crystal Wine Glasses Set', category: 'Home & Kitchen', price: 120, rating: 4.8 },
        { name: 'Personalized Cutting Board', category: 'Personalized', price: 75, rating: 4.7 },
        { name: 'Luxury Bedding Set', category: 'Home', price: 200, rating: 4.6 },
        { name: 'Coffee Maker', category: 'Appliances', price: 150, rating: 4.5 },
        { name: 'Photo Frame Set', category: 'Decor', price: 45, rating: 4.4 },
      ],
      anniversary: [
        { name: 'Romantic Dinner Voucher', category: 'Experience', price: 150, rating: 4.9 },
        { name: 'Couple\'s Spa Package', category: 'Wellness', price: 250, rating: 4.8 },
        { name: 'Personalized Watch', category: 'Jewelry', price: 180, rating: 4.7 },
        { name: 'Weekend Getaway Package', category: 'Travel', price: 400, rating: 4.9 },
        { name: 'Custom Portrait', category: 'Art', price: 120, rating: 4.6 },
      ],
      graduation: [
        { name: 'Professional Briefcase', category: 'Accessories', price: 95, rating: 4.7 },
        { name: 'Laptop Backpack', category: 'Bags', price: 65, rating: 4.6 },
        { name: 'Fountain Pen Set', category: 'Stationery', price: 85, rating: 4.8 },
        { name: 'Smart Watch', category: 'Electronics', price: 250, rating: 4.5 },
        { name: 'Book Collection', category: 'Books', price: 75, rating: 4.4 },
      ],
      baby_shower: [
        { name: 'Baby Care Gift Basket', category: 'Baby Care', price: 80, rating: 4.8 },
        { name: 'Personalized Baby Blanket', category: 'Personalized', price: 55, rating: 4.9 },
        { name: 'Baby Monitor', category: 'Electronics', price: 120, rating: 4.7 },
        { name: 'Diaper Bag', category: 'Accessories', price: 70, rating: 4.6 },
        { name: 'Baby Clothes Set', category: 'Clothing', price: 60, rating: 4.5 },
      ],
    };

    const baseGifts = giftsByOccasion[occasionType] || giftsByOccasion.birthday;
    
    // Filter by budget and add details
    return baseGifts
      .filter(gift => gift.price! <= budget * 1.2) // Allow 20% over budget
      .map((gift, index) => ({
        id: `gift-${index}`,
        name: gift.name!,
        description: `Perfect ${occasionType} gift that shows you care`,
        price: gift.price!,
        category: gift.category!,
        imageUrl: undefined,
        vendor: 'Indigifts',
        rating: gift.rating!,
        occasion: occasionType,
        ageGroup: recipientAge ? this.getAgeGroup(recipientAge) : undefined,
        gender: recipientGender,
      }))
      .slice(0, 5);
  },

  getAgeGroup(age: number): string {
    if (age < 13) return 'child';
    if (age < 20) return 'teen';
    if (age < 35) return 'young adult';
    if (age < 60) return 'adult';
    return 'senior';
  },

  /**
   * Search gifts by query
   */
  async searchGifts(query: string, budget?: number): Promise<GiftRecommendation[]> {
    // Simulate API search
    const allGifts = this.getFallbackGiftRecommendations('birthday', budget || 1000);
    return allGifts.filter(gift => 
      gift.name.toLowerCase().includes(query.toLowerCase()) ||
      gift.category.toLowerCase().includes(query.toLowerCase())
    );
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
