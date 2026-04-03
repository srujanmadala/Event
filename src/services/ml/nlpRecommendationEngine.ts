/**
 * NLP-Based Recommendation Engine
 * Analyzes natural language input and generates structured product recommendations
 * Following a strict 7-step pipeline for intelligent gift/product suggestions
 */

import { generateResponse } from '../aiService';

// Types for the recommendation system
export interface ExtractedFeatures {
  occasion: string;
  recipient: string;
  budget: string;
  interests: string[];
  emotion: string;
  urgency: string;
}

export interface ProductRecommendation {
  product_name: string;
  category: string;
  price_range: string;
  reason: string;
  personalization_note?: string;
  availability?: 'immediate' | 'standard' | 'custom_order';
  match_score?: number;
}

export interface RecommendationOutput {
  intent: 'gift_recommendation' | 'event_planning' | 'vendor_suggestion' | 'budget_planning';
  extracted_features: ExtractedFeatures;
  recommendations: ProductRecommendation[];
  confidence: number;
  processing_notes?: string[];
}

// Entity extraction patterns and mappings
const OCCASION_PATTERNS: Record<string, RegExp> = {
  birthday: /\b(birthday|bday|b-day|birth\s*day)\b/i,
  wedding: /\b(wedding|marriage|wed|nuptial)\b/i,
  anniversary: /\b(anniversary|anni|wedding\s*anniversary)\b/i,
  valentines: /\b(valentine|valentines|valentine's|v-day)\b/i,
  christmas: /\b(christmas|xmas|x-mas|holiday)\b/i,
  diwali: /\b(diwali|deepavali|deepawali)\b/i,
  mothers_day: /\b(mother'?s?\s*day|mom'?s?\s*day)\b/i,
  fathers_day: /\b(father'?s?\s*day|dad'?s?\s*day)\b/i,
  graduation: /\b(graduation|grad|convocation)\b/i,
  housewarming: /\b(housewarming|house\s*warming|new\s*home)\b/i,
  baby_shower: /\b(baby\s*shower|expecting|newborn)\b/i,
  retirement: /\b(retirement|retiring|farewell)\b/i,
  promotion: /\b(promotion|new\s*job|job\s*change)\b/i,
  thank_you: /\b(thank\s*you|thanks|appreciation|gratitude)\b/i,
  apology: /\b(apology|sorry|apologize|make\s*up)\b/i,
  general: /\b(gift|present|something\s*nice)\b/i,
};

const RECIPIENT_PATTERNS: Record<string, RegExp> = {
  mother: /\b(mother|mom|mum|mommy|mummy|ma)\b/i,
  father: /\b(father|dad|daddy|papa|pa)\b/i,
  wife: /\b(wife|spouse|better\s*half)\b/i,
  husband: /\b(husband|hubby|spouse)\b/i,
  girlfriend: /\b(girlfriend|gf|girl\s*friend)\b/i,
  boyfriend: /\b(boyfriend|bf|boy\s*friend)\b/i,
  partner: /\b(partner|significant\s*other|so)\b/i,
  son: /\b(son|boy|kid|child)\b/i,
  daughter: /\b(daughter|girl|kid|child)\b/i,
  brother: /\b(brother|bro|sibling)\b/i,
  sister: /\b(sister|sis|sibling)\b/i,
  friend: /\b(friend|buddy|pal|bestie|best\s*friend|bff)\b/i,
  colleague: /\b(colleague|coworker|co-worker|office\s*mate|workmate)\b/i,
  boss: /\b(boss|manager|supervisor|senior)\b/i,
  teacher: /\b(teacher|professor|mentor|tutor)\b/i,
  grandparent: /\b(grandma|grandpa|grandmother|grandfather|granny|nana|grandparent)\b/i,
  in_laws: /\b(mother-in-law|father-in-law|in-law|in\s*laws)\b/i,
  child: /\b(child|kid|toddler|baby|infant)\b/i,
  teen: /\b(teen|teenager|adolescent)\b/i,
};

const INTEREST_KEYWORDS: Record<string, string[]> = {
  tech: ['tech', 'technology', 'gadget', 'electronic', 'computer', 'gaming', 'gamer', 'phone', 'laptop', 'smart', 'digital'],
  music: ['music', 'musical', 'song', 'singing', 'instrument', 'guitar', 'piano', 'headphone', 'speaker', 'concert', 'band'],
  fashion: ['fashion', 'clothes', 'clothing', 'style', 'trendy', 'dress', 'accessories', 'jewelry', 'watch', 'bag', 'shoes'],
  books: ['book', 'reading', 'reader', 'literature', 'novel', 'author', 'library', 'kindle'],
  fitness: ['fitness', 'gym', 'workout', 'exercise', 'health', 'yoga', 'running', 'sports', 'athletic'],
  cooking: ['cooking', 'cook', 'kitchen', 'chef', 'baking', 'food', 'culinary', 'recipe'],
  travel: ['travel', 'traveling', 'trip', 'adventure', 'explore', 'wanderlust', 'vacation', 'luggage'],
  art: ['art', 'artistic', 'painting', 'drawing', 'craft', 'creative', 'design', 'photography', 'photo'],
  gardening: ['garden', 'gardening', 'plant', 'flower', 'nature', 'outdoor', 'green'],
  beauty: ['beauty', 'skincare', 'makeup', 'cosmetic', 'spa', 'self-care', 'grooming'],
  home_decor: ['home', 'decor', 'decoration', 'interior', 'furniture', 'aesthetic'],
  pet: ['pet', 'dog', 'cat', 'animal', 'puppy', 'kitten'],
  gaming: ['game', 'gaming', 'gamer', 'video game', 'console', 'playstation', 'xbox', 'nintendo'],
  wine: ['wine', 'alcohol', 'whiskey', 'beer', 'drinking', 'cocktail'],
  coffee: ['coffee', 'tea', 'caffeine', 'espresso', 'brew'],
};

const EMOTION_PATTERNS: Record<string, RegExp> = {
  romantic: /\b(romantic|love|loving|intimate|passionate|sweetheart)\b/i,
  surprise: /\b(surprise|surprising|unexpected|shock)\b/i,
  formal: /\b(formal|professional|official|corporate|business)\b/i,
  casual: /\b(casual|informal|fun|chill|relaxed)\b/i,
  sentimental: /\b(sentimental|emotional|meaningful|heartfelt|touching|memory|memories)\b/i,
  funny: /\b(funny|humorous|joke|gag|hilarious|laugh)\b/i,
  luxury: /\b(luxury|luxurious|premium|high-end|expensive|fancy|elegant)\b/i,
  practical: /\b(practical|useful|functional|everyday|daily)\b/i,
  unique: /\b(unique|special|one-of-a-kind|custom|personalized|personalised)\b/i,
  thoughtful: /\b(thoughtful|considerate|caring|sweet)\b/i,
};

const URGENCY_PATTERNS: Record<string, RegExp> = {
  immediate: /\b(today|tonight|now|urgent|asap|immediately|right\s*now|same\s*day)\b/i,
  last_minute: /\b(last\s*minute|last-minute|tomorrow|quick|fast|hurry|rushing)\b/i,
  this_week: /\b(this\s*week|few\s*days|couple\s*days|soon)\b/i,
  planned: /\b(next\s*week|next\s*month|planning|advance|plenty\s*of\s*time)\b/i,
};

// Product category mappings
const PRODUCT_CATEGORIES: Record<string, ProductRecommendation[]> = {
  tech: [
    { product_name: 'Wireless Earbuds', category: 'Electronics', price_range: '₹1500-₹5000', reason: 'Perfect for tech enthusiasts who enjoy music on the go' },
    { product_name: 'Smart Watch', category: 'Wearables', price_range: '₹2000-₹15000', reason: 'Combines tech with daily utility for fitness tracking' },
    { product_name: 'Portable Bluetooth Speaker', category: 'Audio', price_range: '₹1000-₹5000', reason: 'Great for music lovers who enjoy portability' },
    { product_name: 'Power Bank (20000mAh)', category: 'Accessories', price_range: '₹1000-₹2500', reason: 'Essential tech accessory for staying connected' },
    { product_name: 'LED Desk Lamp with Wireless Charger', category: 'Smart Home', price_range: '₹1500-₹3000', reason: 'Combines functionality with modern design' },
    { product_name: 'Mechanical Keyboard', category: 'Computer Accessories', price_range: '₹2000-₹8000', reason: 'Perfect for gamers and tech professionals' },
  ],
  music: [
    { product_name: 'Premium Headphones', category: 'Audio', price_range: '₹2000-₹10000', reason: 'High-quality audio experience for music lovers' },
    { product_name: 'Vinyl Record Player', category: 'Audio Equipment', price_range: '₹5000-₹15000', reason: 'Classic choice for audiophiles who appreciate vintage sound' },
    { product_name: 'Music Streaming Subscription', category: 'Digital', price_range: '₹500-₹1500/year', reason: 'Access to millions of songs' },
    { product_name: 'Guitar Accessories Kit', category: 'Instruments', price_range: '₹500-₹2000', reason: 'Essential tools for guitar enthusiasts' },
    { product_name: 'Concert Tickets', category: 'Experiences', price_range: '₹1000-₹10000', reason: 'Memorable experience for live music fans' },
    { product_name: 'Portable Music Player', category: 'Electronics', price_range: '₹3000-₹15000', reason: 'Dedicated device for music enthusiasts' },
  ],
  fashion: [
    { product_name: 'Designer Wallet', category: 'Accessories', price_range: '₹1000-₹5000', reason: 'Stylish and practical everyday accessory' },
    { product_name: 'Premium Sunglasses', category: 'Eyewear', price_range: '₹1500-₹8000', reason: 'Fashion statement with UV protection' },
    { product_name: 'Silk Scarf', category: 'Accessories', price_range: '₹800-₹3000', reason: 'Elegant accessory for any outfit' },
    { product_name: 'Watch (Analog)', category: 'Accessories', price_range: '₹2000-₹20000', reason: 'Timeless fashion accessory' },
    { product_name: 'Leather Belt', category: 'Accessories', price_range: '₹500-₹2500', reason: 'Essential wardrobe staple' },
    { product_name: 'Jewelry Set', category: 'Jewelry', price_range: '₹2000-₹15000', reason: 'Beautiful adornment for special occasions' },
  ],
  books: [
    { product_name: 'Bestseller Book Collection', category: 'Books', price_range: '₹500-₹2000', reason: 'Curated selection of popular reads' },
    { product_name: 'E-Reader Device', category: 'Electronics', price_range: '₹8000-₹15000', reason: 'Library in pocket for avid readers' },
    { product_name: 'Book Subscription Box', category: 'Subscription', price_range: '₹1000-₹2000/month', reason: 'Monthly surprise for book lovers' },
    { product_name: 'Personalized Leather Bookmark', category: 'Accessories', price_range: '₹200-₹800', reason: 'Thoughtful gift for readers' },
    { product_name: 'Reading Light', category: 'Accessories', price_range: '₹300-₹1500', reason: 'Practical for nighttime reading' },
  ],
  fitness: [
    { product_name: 'Fitness Tracker Band', category: 'Wearables', price_range: '₹1500-₹5000', reason: 'Track workouts and health metrics' },
    { product_name: 'Yoga Mat (Premium)', category: 'Fitness Equipment', price_range: '₹1000-₹3000', reason: 'Essential for yoga and floor exercises' },
    { product_name: 'Resistance Bands Set', category: 'Fitness Equipment', price_range: '₹500-₹1500', reason: 'Versatile workout equipment' },
    { product_name: 'Gym Bag', category: 'Accessories', price_range: '₹1000-₹3000', reason: 'Stylish and functional for gym-goers' },
    { product_name: 'Protein Shaker Bottle', category: 'Fitness Accessories', price_range: '₹300-₹800', reason: 'Essential for fitness enthusiasts' },
    { product_name: 'Sports Shoes', category: 'Footwear', price_range: '₹2000-₹10000', reason: 'Performance footwear for active lifestyle' },
  ],
  cooking: [
    { product_name: 'Air Fryer', category: 'Kitchen Appliances', price_range: '₹3000-₹10000', reason: 'Healthy cooking made easy' },
    { product_name: 'Chef Knife Set', category: 'Kitchenware', price_range: '₹2000-₹8000', reason: 'Professional-grade cooking tools' },
    { product_name: 'Cookbook Collection', category: 'Books', price_range: '₹500-₹2000', reason: 'Inspiration for culinary adventures' },
    { product_name: 'Spice Box Set', category: 'Gourmet', price_range: '₹800-₹2500', reason: 'Exotic flavors for cooking enthusiasts' },
    { product_name: 'Stand Mixer', category: 'Kitchen Appliances', price_range: '₹5000-₹20000', reason: 'Essential for baking enthusiasts' },
    { product_name: 'Apron with Personalization', category: 'Kitchen Accessories', price_range: '₹500-₹1500', reason: 'Personalized touch for home chefs' },
  ],
  beauty: [
    { product_name: 'Skincare Gift Set', category: 'Beauty', price_range: '₹1500-₹5000', reason: 'Luxurious self-care essentials' },
    { product_name: 'Perfume/Cologne', category: 'Fragrance', price_range: '₹2000-₹10000', reason: 'Signature scent for everyday elegance' },
    { product_name: 'Makeup Palette', category: 'Cosmetics', price_range: '₹1000-₹5000', reason: 'Versatile colors for any look' },
    { product_name: 'Spa Voucher', category: 'Experiences', price_range: '₹2000-₹8000', reason: 'Relaxing experience for self-care' },
    { product_name: 'Hair Styling Tool', category: 'Beauty Tools', price_range: '₹1500-₹5000', reason: 'Professional styling at home' },
  ],
  home_decor: [
    { product_name: 'Decorative Plant with Pot', category: 'Home Decor', price_range: '₹500-₹2000', reason: 'Brings life and freshness to any space' },
    { product_name: 'Scented Candle Set', category: 'Home Fragrance', price_range: '₹800-₹2500', reason: 'Creates ambiance and relaxation' },
    { product_name: 'Photo Frame (Digital)', category: 'Home Electronics', price_range: '₹3000-₹8000', reason: 'Displays cherished memories' },
    { product_name: 'Throw Blanket', category: 'Home Textiles', price_range: '₹1000-₹3000', reason: 'Cozy addition to any home' },
    { product_name: 'Wall Art Print', category: 'Art', price_range: '₹500-₹5000', reason: 'Personalizes living space' },
  ],
  personalized: [
    { product_name: 'Custom Photo Book', category: 'Personalized', price_range: '₹1000-₹3000', reason: 'Captures precious memories in a beautiful format' },
    { product_name: 'Engraved Jewelry', category: 'Personalized Jewelry', price_range: '₹1500-₹8000', reason: 'Meaningful keepsake with personal touch' },
    { product_name: 'Custom Portrait', category: 'Art', price_range: '₹2000-₹10000', reason: 'Unique artistic representation' },
    { product_name: 'Personalized Mug', category: 'Personalized', price_range: '₹300-₹800', reason: 'Daily reminder of thoughtfulness' },
    { product_name: 'Name Necklace', category: 'Jewelry', price_range: '₹1000-₹5000', reason: 'Personal and stylish accessory' },
    { product_name: 'Custom Phone Case', category: 'Accessories', price_range: '₹500-₹1500', reason: 'Personalized protection for their device' },
  ],
  experiences: [
    { product_name: 'Dinner Voucher (Fine Dining)', category: 'Experiences', price_range: '₹2000-₹8000', reason: 'Memorable culinary experience' },
    { product_name: 'Adventure Activity Booking', category: 'Experiences', price_range: '₹1500-₹10000', reason: 'Thrilling experience for adventure seekers' },
    { product_name: 'Movie/Show Tickets', category: 'Entertainment', price_range: '₹500-₹2000', reason: 'Fun outing experience' },
    { product_name: 'Cooking Class', category: 'Experiences', price_range: '₹2000-₹5000', reason: 'Learn new skills together' },
    { product_name: 'Spa Day Package', category: 'Wellness', price_range: '₹3000-₹10000', reason: 'Ultimate relaxation experience' },
  ],
  quick_gifts: [
    { product_name: 'Gift Card (Amazon/Flipkart)', category: 'Gift Cards', price_range: '₹500-₹10000', reason: 'Let them choose what they love', availability: 'immediate' },
    { product_name: 'Chocolate Gift Box', category: 'Food & Sweets', price_range: '₹500-₹2000', reason: 'Universally loved sweet treat', availability: 'immediate' },
    { product_name: 'Flower Bouquet', category: 'Flowers', price_range: '₹500-₹2500', reason: 'Classic gesture of affection', availability: 'immediate' },
    { product_name: 'Cake', category: 'Food & Sweets', price_range: '₹500-₹2000', reason: 'Perfect for celebrations', availability: 'immediate' },
    { product_name: 'Wine/Champagne', category: 'Beverages', price_range: '₹1000-₹5000', reason: 'Celebratory drink for special moments', availability: 'immediate' },
  ],
};

class NLPRecommendationEngine {
  /**
   * Main entry point - Process natural language input and generate recommendations
   */
  async processInput(userInput: string): Promise<RecommendationOutput> {
    const processingNotes: string[] = [];
    
    // Step 1: Extract features from input
    const extractedFeatures = this.extractFeatures(userInput);
    processingNotes.push(`Extracted ${Object.values(extractedFeatures).filter(v => v && (Array.isArray(v) ? v.length > 0 : true)).length} features from input`);
    
    // Step 2: Interpret context and infer missing details
    const enrichedFeatures = this.interpretContext(extractedFeatures, userInput);
    processingNotes.push('Context interpretation complete');
    
    // Step 3: Classify intent
    const intent = this.classifyIntent(userInput, enrichedFeatures);
    processingNotes.push(`Classified intent as: ${intent}`);
    
    // Step 4 & 5: Map to categories and generate recommendations
    const recommendations = await this.generateRecommendations(enrichedFeatures, userInput);
    processingNotes.push(`Generated ${recommendations.length} recommendations`);
    
    // Step 6: Optimize output
    const optimizedRecommendations = this.optimizeRecommendations(recommendations, enrichedFeatures);
    
    // Calculate confidence
    const confidence = this.calculateConfidence(extractedFeatures, optimizedRecommendations);
    
    return {
      intent,
      extracted_features: enrichedFeatures,
      recommendations: optimizedRecommendations,
      confidence,
      processing_notes: processingNotes,
    };
  }

  /**
   * Step 1: Extract key entities from user input
   */
  private extractFeatures(input: string): ExtractedFeatures {
    const features: ExtractedFeatures = {
      occasion: '',
      recipient: '',
      budget: '',
      interests: [],
      emotion: '',
      urgency: '',
    };

    // Extract occasion
    for (const [occasion, pattern] of Object.entries(OCCASION_PATTERNS)) {
      if (pattern.test(input)) {
        features.occasion = occasion;
        break;
      }
    }

    // Extract recipient
    for (const [recipient, pattern] of Object.entries(RECIPIENT_PATTERNS)) {
      if (pattern.test(input)) {
        features.recipient = recipient;
        break;
      }
    }

    // Extract budget
    features.budget = this.extractBudget(input);

    // Extract interests
    features.interests = this.extractInterests(input);

    // Extract emotion/tone
    for (const [emotion, pattern] of Object.entries(EMOTION_PATTERNS)) {
      if (pattern.test(input)) {
        features.emotion = emotion;
        break;
      }
    }

    // Extract urgency
    for (const [urgency, pattern] of Object.entries(URGENCY_PATTERNS)) {
      if (pattern.test(input)) {
        features.urgency = urgency;
        break;
      }
    }

    return features;
  }

  /**
   * Extract budget from input
   */
  private extractBudget(input: string): string {
    // Check for numeric budget
    const numericPatterns = [
      /(?:under|below|less than|upto|up to|within|max|maximum)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:,\d{3})*(?:k)?)/i,
      /(?:₹|rs\.?|inr)\s*(\d+(?:,\d{3})*(?:k)?)/i,
      /(\d+(?:,\d{3})*(?:k)?)\s*(?:₹|rs\.?|inr|rupees?|budget)/i,
      /budget\s*(?:is|of|around|about)?\s*(?:₹|rs\.?)?\s*(\d+(?:,\d{3})*(?:k)?)/i,
    ];

    for (const pattern of numericPatterns) {
      const match = input.match(pattern);
      if (match) {
        let amount = match[1].replace(/,/g, '');
        if (amount.toLowerCase().endsWith('k')) {
          amount = (parseInt(amount) * 1000).toString();
        }
        const numAmount = parseInt(amount);
        
        if (numAmount <= 500) return 'very_low';
        if (numAmount <= 1000) return 'low';
        if (numAmount <= 3000) return 'medium';
        if (numAmount <= 7000) return 'high';
        return 'premium';
      }
    }

    // Check for descriptive budget
    if (/\b(cheap|affordable|budget|inexpensive|economical|low\s*budget)\b/i.test(input)) {
      return 'low';
    }
    if (/\b(moderate|mid-range|medium|reasonable)\b/i.test(input)) {
      return 'medium';
    }
    if (/\b(expensive|premium|luxury|high-end|splurge|no\s*budget)\b/i.test(input)) {
      return 'premium';
    }

    return 'medium'; // Default
  }

  /**
   * Extract interests from input
   */
  private extractInterests(input: string): string[] {
    const interests: string[] = [];
    const lowerInput = input.toLowerCase();

    for (const [interest, keywords] of Object.entries(INTEREST_KEYWORDS)) {
      for (const keyword of keywords) {
        if (lowerInput.includes(keyword)) {
          if (!interests.includes(interest)) {
            interests.push(interest);
          }
          break;
        }
      }
    }

    return interests;
  }

  /**
   * Step 2: Interpret context and infer missing details
   */
  private interpretContext(features: ExtractedFeatures, input: string): ExtractedFeatures {
    const enriched = { ...features };

    // Infer occasion from recipient if not specified
    if (!enriched.occasion && enriched.recipient) {
      if (['wife', 'husband', 'girlfriend', 'boyfriend', 'partner'].includes(enriched.recipient)) {
        if (enriched.emotion === 'romantic') {
          enriched.occasion = 'valentines';
        }
      }
    }

    // Infer emotion from keywords
    if (!enriched.emotion) {
      if (/\b(romantic|love|sweetheart)\b/i.test(input)) {
        enriched.emotion = 'romantic';
      } else if (/\b(corporate|office|professional)\b/i.test(input)) {
        enriched.emotion = 'formal';
      } else if (/\b(special|memorable|meaningful)\b/i.test(input)) {
        enriched.emotion = 'sentimental';
      } else if (/\b(fun|funny|gag)\b/i.test(input)) {
        enriched.emotion = 'funny';
      } else {
        enriched.emotion = 'thoughtful';
      }
    }

    // Infer urgency if not specified
    if (!enriched.urgency) {
      enriched.urgency = 'planned';
    }

    // Infer recipient age group from context
    if (enriched.recipient === 'child' || /\b(\d+)\s*year\s*old\b/i.test(input)) {
      const ageMatch = input.match(/\b(\d+)\s*year\s*old\b/i);
      if (ageMatch) {
        const age = parseInt(ageMatch[1]);
        if (age < 13) enriched.recipient = 'child';
        else if (age < 20) enriched.recipient = 'teen';
      }
    }

    // Add default interests based on recipient if none found
    if (enriched.interests.length === 0) {
      enriched.interests = this.inferInterestsFromRecipient(enriched.recipient);
    }

    return enriched;
  }

  /**
   * Infer likely interests based on recipient
   */
  private inferInterestsFromRecipient(recipient: string): string[] {
    const recipientInterests: Record<string, string[]> = {
      mother: ['home_decor', 'beauty', 'cooking'],
      father: ['tech', 'fitness'],
      wife: ['fashion', 'beauty', 'home_decor'],
      husband: ['tech', 'fitness', 'gaming'],
      girlfriend: ['fashion', 'beauty'],
      boyfriend: ['tech', 'gaming', 'fitness'],
      friend: ['tech', 'experiences'],
      colleague: ['tech', 'books'],
      boss: ['books', 'home_decor'],
      teen: ['tech', 'gaming', 'music'],
      child: ['gaming'],
      grandparent: ['home_decor', 'books'],
    };

    return recipientInterests[recipient] || ['personalized'];
  }

  /**
   * Step 3: Classify intent
   */
  private classifyIntent(
    input: string,
    features: ExtractedFeatures
  ): RecommendationOutput['intent'] {
    const lowerInput = input.toLowerCase();

    if (/\b(plan|planning|organize|event|party|celebration)\b/i.test(lowerInput)) {
      return 'event_planning';
    }

    if (/\b(vendor|caterer|photographer|decorator|venue)\b/i.test(lowerInput)) {
      return 'vendor_suggestion';
    }

    if (/\b(budget|cost|expense|afford|spend|price)\b/i.test(lowerInput) && 
        !/\b(gift|present|buy)\b/i.test(lowerInput)) {
      return 'budget_planning';
    }

    return 'gift_recommendation';
  }

  /**
   * Step 4 & 5: Generate recommendations based on features
   */
  private async generateRecommendations(
    features: ExtractedFeatures,
    originalInput: string
  ): Promise<ProductRecommendation[]> {
    const recommendations: ProductRecommendation[] = [];
    const addedProducts = new Set<string>();

    // Add urgency-based quick gifts if needed
    if (['immediate', 'last_minute'].includes(features.urgency)) {
      const quickGifts = PRODUCT_CATEGORIES['quick_gifts'] || [];
      quickGifts.slice(0, 2).forEach(gift => {
        if (!addedProducts.has(gift.product_name)) {
          recommendations.push({
            ...gift,
            reason: gift.reason + ' (Available immediately)',
            availability: 'immediate',
          });
          addedProducts.add(gift.product_name);
        }
      });
    }

    // Add interest-based recommendations
    for (const interest of features.interests) {
      const categoryProducts = PRODUCT_CATEGORIES[interest] || [];
      categoryProducts.slice(0, 3).forEach(product => {
        if (!addedProducts.has(product.product_name)) {
          recommendations.push({
            ...product,
            match_score: 90,
          });
          addedProducts.add(product.product_name);
        }
      });
    }

    // Add emotion-based recommendations
    if (features.emotion === 'romantic') {
      const romanticGifts = [
        { product_name: 'Couple Photo Frame', category: 'Personalized', price_range: '₹800-₹2000', reason: 'Romantic keepsake for cherished memories' },
        { product_name: 'Rose Bouquet with Chocolates', category: 'Romantic', price_range: '₹1000-₹3000', reason: 'Classic romantic gesture' },
      ];
      romanticGifts.forEach(gift => {
        if (!addedProducts.has(gift.product_name)) {
          recommendations.push({ ...gift, match_score: 85 });
          addedProducts.add(gift.product_name);
        }
      });
    }

    if (features.emotion === 'sentimental') {
      const personalizedGifts = PRODUCT_CATEGORIES['personalized'] || [];
      personalizedGifts.slice(0, 2).forEach(gift => {
        if (!addedProducts.has(gift.product_name)) {
          recommendations.push({ ...gift, match_score: 85 });
          addedProducts.add(gift.product_name);
        }
      });
    }

    // Add occasion-specific recommendations
    const occasionGifts = this.getOccasionSpecificGifts(features.occasion);
    occasionGifts.forEach(gift => {
      if (!addedProducts.has(gift.product_name)) {
        recommendations.push({ ...gift, match_score: 80 });
        addedProducts.add(gift.product_name);
      }
    });

    // If still not enough, add experience-based gifts
    if (recommendations.length < 5) {
      const experienceGifts = PRODUCT_CATEGORIES['experiences'] || [];
      experienceGifts.slice(0, 2).forEach(gift => {
        if (!addedProducts.has(gift.product_name)) {
          recommendations.push({ ...gift, match_score: 70 });
          addedProducts.add(gift.product_name);
        }
      });
    }

    // Use AI to enhance recommendations if we have complex input
    if (originalInput.length > 50 && recommendations.length < 7) {
      try {
        const aiRecommendations = await this.getAIEnhancedRecommendations(originalInput, features);
        aiRecommendations.forEach(rec => {
          if (!addedProducts.has(rec.product_name) && recommendations.length < 7) {
            recommendations.push(rec);
            addedProducts.add(rec.product_name);
          }
        });
      } catch (error) {
        // Continue with rule-based recommendations
      }
    }

    return recommendations;
  }

  /**
   * Get occasion-specific gift recommendations
   */
  private getOccasionSpecificGifts(occasion: string): ProductRecommendation[] {
    const occasionGifts: Record<string, ProductRecommendation[]> = {
      birthday: [
        { product_name: 'Birthday Cake', category: 'Food', price_range: '₹500-₹2000', reason: 'Essential birthday celebration item' },
        { product_name: 'Birthday Banner & Decorations', category: 'Party Supplies', price_range: '₹300-₹1000', reason: 'Sets the festive mood' },
      ],
      wedding: [
        { product_name: 'Silver Gift Article', category: 'Home Decor', price_range: '₹2000-₹10000', reason: 'Traditional and valuable wedding gift' },
        { product_name: 'Couple Spa Voucher', category: 'Experiences', price_range: '₹5000-₹15000', reason: 'Relaxing experience for newlyweds' },
      ],
      anniversary: [
        { product_name: 'Couple Watch Set', category: 'Accessories', price_range: '₹5000-₹20000', reason: 'Matching timepieces symbolize togetherness' },
        { product_name: 'Romantic Dinner Voucher', category: 'Experiences', price_range: '₹3000-₹8000', reason: 'Special dining experience for the occasion' },
      ],
      housewarming: [
        { product_name: 'Indoor Plant Set', category: 'Home Decor', price_range: '₹500-₹2000', reason: 'Brings life and freshness to new home' },
        { product_name: 'Kitchen Appliance', category: 'Home', price_range: '₹2000-₹8000', reason: 'Practical addition to new household' },
      ],
      graduation: [
        { product_name: 'Professional Pen Set', category: 'Stationery', price_range: '₹1000-₹5000', reason: 'Marks the beginning of professional journey' },
        { product_name: 'Laptop Bag', category: 'Accessories', price_range: '₹1500-₹5000', reason: 'Practical for new career or studies' },
      ],
    };

    return occasionGifts[occasion] || [];
  }

  /**
   * Get AI-enhanced recommendations for complex queries
   */
  private async getAIEnhancedRecommendations(
    input: string,
    features: ExtractedFeatures
  ): Promise<ProductRecommendation[]> {
    const prompt = `Based on this gift request: "${input}"

Extracted details:
- Occasion: ${features.occasion || 'not specified'}
- Recipient: ${features.recipient || 'not specified'}  
- Budget: ${features.budget || 'medium'}
- Interests: ${features.interests.join(', ') || 'not specified'}
- Tone: ${features.emotion || 'thoughtful'}
- Urgency: ${features.urgency || 'normal'}

Suggest 3 specific gift ideas. For each, provide:
1. Product name
2. Category
3. Price range in INR
4. Why it fits

Format as JSON array.`;

    try {
      const response = await generateResponse(prompt, {}, 'gift');
      
      // Try to parse AI response
      const jsonMatch = response.message.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.map((item: any) => ({
          product_name: item.product_name || item.name || 'Gift Item',
          category: item.category || 'General',
          price_range: item.price_range || '₹1000-₹3000',
          reason: item.reason || item.why || 'AI recommended based on your preferences',
          match_score: 75,
        }));
      }
    } catch (error) {
      // Return empty if AI fails
    }

    return [];
  }

  /**
   * Step 6: Optimize recommendations
   */
  private optimizeRecommendations(
    recommendations: ProductRecommendation[],
    features: ExtractedFeatures
  ): ProductRecommendation[] {
    let optimized = [...recommendations];

    // Filter by budget
    optimized = this.filterByBudget(optimized, features.budget);

    // Ensure diversity - limit same category
    optimized = this.ensureDiversity(optimized);

    // Sort by match score
    optimized.sort((a, b) => (b.match_score || 70) - (a.match_score || 70));

    // Add personalization notes
    optimized = optimized.map(rec => ({
      ...rec,
      personalization_note: this.generatePersonalizationNote(rec, features),
    }));

    // Return top 5-7
    return optimized.slice(0, 7);
  }

  /**
   * Filter recommendations by budget
   */
  private filterByBudget(
    recommendations: ProductRecommendation[],
    budget: string
  ): ProductRecommendation[] {
    const budgetRanges: Record<string, { min: number; max: number }> = {
      very_low: { min: 0, max: 500 },
      low: { min: 0, max: 1500 },
      medium: { min: 500, max: 5000 },
      high: { min: 2000, max: 10000 },
      premium: { min: 5000, max: Infinity },
    };

    const range = budgetRanges[budget] || budgetRanges.medium;

    return recommendations.filter(rec => {
      // Extract min price from price_range
      const priceMatch = rec.price_range.match(/₹?(\d+(?:,\d{3})*)/);
      if (priceMatch) {
        const minPrice = parseInt(priceMatch[1].replace(/,/g, ''));
        return minPrice >= range.min * 0.5 && minPrice <= range.max * 1.5;
      }
      return true;
    });
  }

  /**
   * Ensure recommendation diversity
   */
  private ensureDiversity(recommendations: ProductRecommendation[]): ProductRecommendation[] {
    const categoryCount: Record<string, number> = {};
    const diverse: ProductRecommendation[] = [];

    for (const rec of recommendations) {
      const category = rec.category;
      const count = categoryCount[category] || 0;
      
      if (count < 2) { // Max 2 per category
        diverse.push(rec);
        categoryCount[category] = count + 1;
      }
    }

    return diverse;
  }

  /**
   * Generate personalization note
   */
  private generatePersonalizationNote(
    recommendation: ProductRecommendation,
    features: ExtractedFeatures
  ): string {
    const notes: string[] = [];

    if (features.recipient) {
      notes.push(`Perfect choice for your ${features.recipient.replace('_', ' ')}`);
    }

    if (features.emotion === 'romantic') {
      notes.push('Add a heartfelt note to make it extra special');
    }

    if (features.emotion === 'sentimental') {
      notes.push('Consider adding a personal touch or memory');
    }

    if (features.occasion) {
      notes.push(`Great fit for ${features.occasion.replace('_', ' ')} celebrations`);
    }

    return notes[0] || 'A thoughtful choice that shows you care';
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(
    features: ExtractedFeatures,
    recommendations: ProductRecommendation[]
  ): number {
    let score = 50; // Base score

    // Add points for extracted features
    if (features.occasion) score += 10;
    if (features.recipient) score += 10;
    if (features.budget) score += 5;
    if (features.interests.length > 0) score += 10;
    if (features.emotion) score += 5;
    if (features.urgency) score += 5;

    // Add points for recommendation quality
    if (recommendations.length >= 5) score += 5;
    
    const avgMatchScore = recommendations.reduce((sum, r) => sum + (r.match_score || 70), 0) / recommendations.length;
    if (avgMatchScore >= 80) score += 10;

    return Math.min(100, score);
  }

  /**
   * Format output as strict JSON (for API responses)
   */
  formatAsJSON(output: RecommendationOutput): string {
    const formatted = {
      intent: output.intent,
      extracted_features: output.extracted_features,
      recommendations: output.recommendations.map(r => ({
        product_name: r.product_name,
        category: r.category,
        price_range: r.price_range,
        reason: r.reason,
        ...(r.personalization_note && { personalization_note: r.personalization_note }),
      })),
    };

    return JSON.stringify(formatted, null, 2);
  }
}

export const nlpRecommendationEngine = new NLPRecommendationEngine();

// Convenience function for direct use
export async function getRecommendations(userInput: string): Promise<RecommendationOutput> {
  return nlpRecommendationEngine.processInput(userInput);
}

export async function getRecommendationsJSON(userInput: string): Promise<string> {
  const output = await nlpRecommendationEngine.processInput(userInput);
  return nlpRecommendationEngine.formatAsJSON(output);
}
