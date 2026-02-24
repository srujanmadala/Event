# ML & AI Implementation Guide

## Overview

This document provides a comprehensive guide to all ML and AI features implemented in the Event Planning Application. The system uses a combination of Machine Learning algorithms, Natural Language Processing, and AI-powered services to provide intelligent recommendations and automation.

---

## 🎯 Implemented Features

### 1. **Personalized Gift Recommendation System**

**Location:** `src/services/ml/collaborativeFiltering.ts`

**Technologies:**
- Collaborative Filtering (User-Item Matrix, Cosine Similarity)
- Content-Based Filtering (Feature Matching)
- Hybrid Recommendation Engine

**How it works:**
1. **Collaborative Filtering:** Analyzes user interactions (viewed, purchased, favorited, rated) to build a user-item matrix
2. **Cosine Similarity:** Finds similar users based on their gift preferences
3. **Content-Based:** Matches gift features (category, price, occasion) with user preferences
4. **Hybrid Approach:** Combines both methods (60% collaborative, 40% content-based)

**Usage:**
```typescript
import { HybridRecommendationEngine } from './services/ml';

const engine = new HybridRecommendationEngine();

// Train with historical data
engine.train(userInteractions);

// Get recommendations
const recommendations = engine.getRecommendations(
  userId,
  userPreferences,
  allGifts,
  { count: 10, collaborativeWeight: 0.6, contentWeight: 0.4 }
);
```

**Database Tables:**
- `gift_interactions` - Tracks user-gift interactions for collaborative filtering
- Stores: user_id, gift_id, interaction_type, rating, timestamp

---

### 2. **Event Planning Intelligence**

**Location:** `src/services/eventPlanningIntelligence.ts`

**Technologies:**
- NLP-powered parsing using Groq API
- LLM reasoning for intelligent suggestions

**Features:**
- Theme suggestions with suitability scores
- Venue/location recommendations
- Decoration ideas with difficulty levels
- Return gift suggestions
- Timeline generation
- Automated checklist creation
- Budget breakdown by category

**Usage:**
```typescript
import { EventPlanningService } from './services/eventPlanningIntelligence';

const eventPlan = await EventPlanningService.generateEventPlan(
  'birthday',
  {
    guestCount: 50,
    budget: 5000,
    date: '2026-06-15',
    location: 'New York',
  }
);

// Returns comprehensive plan with themes, locations, decorations, timeline, checklist
```

**Output Structure:**
```typescript
{
  eventType: string,
  suggestions: {
    themes: EventSuggestion[],
    locations: LocationSuggestion[],
    decorations: DecorationIdea[],
    returnGifts: ReturnGiftIdea[]
  },
  timeline: EventTimeline[],
  checklist: EventChecklistItem[],
  budgetBreakdown: { category, percentage, estimatedAmount }[],
  tips: string[],
  warnings: string[]
}
```

---

### 3. **Smart Reminder Optimization**

**Location:** `src/services/ml/smartReminderOptimization.ts`

**Technologies:**
- Time-series analysis
- Behavioral pattern recognition
- Priority scoring algorithms

**How it works:**
1. **Behavior Analysis:** Tracks user's response patterns (avg response time, preferred time of day, procrastination tendency)
2. **Priority Calculation:** Uses urgency (0-10), importance (0-10), and user impact (0-10) to calculate priority
3. **Optimal Timing:** Determines best time to send reminders based on user patterns
4. **Adaptive Learning:** Learns from user responses to improve future timing

**Priority Formula:**
```
Priority = (Urgency × 0.4) + (Importance × 0.4) + (UserImpact × 0.2)
```

**Usage:**
```typescript
import { SmartReminderService } from './services/ml';

// Analyze user behavior
const behaviorPattern = await SmartReminderService.analyzeUserBehavior(userId);

// Calculate optimal reminder time
const optimalTime = await SmartReminderService.calculateOptimalReminderTime(
  userId,
  taskDueDate,
  'booking',  // task type
  8          // priority score
);

// Get prioritized task list
const prioritized = await SmartReminderService.getPrioritizedTasks(userId, tasks);
```

**Database Tables:**
- `reminder_optimization` - Stores reminder timing data and user responses
- Tracks: optimal_time, priority_score, user_response, response_time

**User Behavior Patterns:**
```typescript
{
  avgResponseTime: number,       // hours
  preferredTimeOfDay: 'morning' | 'afternoon' | 'evening' | 'night',
  preferredDayOfWeek: 0-6,
  procrastinationTendency: 0-1,  // 0 = acts immediately, 1 = always delays
  taskCompletionRate: 0-1,
  avgDelayTime: number           // hours
}
```

---

### 4. **Vendor Recommendation Engine**

**Location:** `src/services/ml/vendorRankingEngine.ts`

**Technologies:**
- ML-based ranking algorithms
- Sentiment analysis (AI-powered)
- Multi-factor scoring

**Scoring Components:**

1. **Sentiment Score (0-10):** AI analysis of review text
2. **Popularity Score (0-10):** Based on bookings, views, account age
3. **Context Match Score (0-10):** How well vendor matches event needs
4. **Reliability Score (0-10):** Rating, completion rate, review count
5. **Price Alignment Score (0-10):** How well vendor price matches budget
6. **Location Score (0-10):** Proximity to event location
7. **Availability Score (0-10):** Calendar availability

**Final Score Calculation:**
```
FinalScore = (Sentiment × 0.20) + (Popularity × 0.10) + (ContextMatch × 0.20) +
             (Reliability × 0.20) + (PriceAlignment × 0.15) + (Location × 0.10) +
             (Availability × 0.05)
```

**Usage:**
```typescript
import { VendorMLService } from './services/ml';

// Get ML-ranked vendors
const rankedVendors = await VendorMLService.getMLRankedVendors(
  'catering',  // category
  {
    eventType: 'wedding',
    guestCount: 100,
    budget: 5000,
    eventLocation: { lat: 40.7128, lng: -74.0060 },
    date: '2026-06-15'
  },
  {
    limit: 10,
    customWeights: {
      sentiment: 0.25,
      contextMatch: 0.25,
      priceAlignment: 0.20
    }
  }
);

// Store scores for analytics
await VendorMLService.storeVendorMLScores(userId, category, scores);
```

**Database Tables:**
- `vendor_ml_scores` - Cached ML scores
- `vendor_reviews` - Review data for sentiment analysis

---

### 5. **Budget Prediction & Optimization**

**Location:** `src/services/ml/budgetPrediction.ts`

**Technologies:**
- Linear regression models
- Optimization algorithms
- Market condition analysis

**Features:**

**a) Budget Prediction:**
- Uses historical cost data per event type
- Applies location multipliers (NYC: 1.5×, SF: 1.4×, etc.)
- Seasonal adjustments (peak season: 1.15×, off-season: 0.9×)
- Market conditions (inflation, demand)

**Prediction Formula:**
```
BaseCost = baseCostPerGuest × guestCount
AdjustedCost = BaseCost × locationMultiplier × seasonalityFactor × marketFactor
```

**b) Budget Tiers:**
- **Basic:** 60% of predicted budget
- **Standard:** 100% of predicted budget
- **Premium:** 150% of predicted budget

**c) Budget Optimization:**
- AI-powered analysis of current allocations
- Suggests reallocation to maximize value
- Identifies cost-saving opportunities

**Usage:**
```typescript
import { BudgetMLService } from './services/ml';

// Predict budget
const prediction = await BudgetMLService.predictBudget(
  'wedding',
  150,        // guest count
  'New York',
  '2026-06-15',
  {
    includePhotography: true,
    venueTier: 'mid-range',
    cateringType: 'plated'
  }
);

// Generate budget tiers
const tiers = await BudgetMLService.generateBudgetTiers('wedding', 150, 'New York');

// Optimize existing budget
const optimized = await BudgetMLService.optimizeBudget(
  10000,  // current budget
  currentAllocations,
  'wedding',
  {
    priorityCategories: ['venue', 'catering'],
    targetSavings: 1000
  }
);

// Get cost-saving suggestions
const savings = await BudgetMLService.suggestCostSavings('wedding', 10000);
```

**Database Tables:**
- `budget_predictions` - Stored predictions with confidence levels

---

### 6. **User Preference Learning**

**Location:** `src/services/ml/userPreferenceLearning.ts`

**Technologies:**
- K-means clustering
- Behavioral pattern analysis
- Preference extraction

**How it works:**

1. **Data Collection:** Tracks user activities (events created, vendors viewed, searches, budgets set)
2. **Feature Extraction:** Converts user data to numerical vectors
3. **Clustering:** Groups similar users using K-means algorithm
4. **Profile Building:** Creates preference profile based on cluster and individual behavior

**User Clusters:**
- Premium Quick Planners (high budget, fast decisions)
- Premium Careful Planners (high budget, thorough research)
- Mid-Range Quick Planners
- Mid-Range Careful Planners
- Budget Quick Planners
- Budget Careful Planners

**Usage:**
```typescript
import { PreferenceLearningService } from './services/ml';

// Build user profile
const profile = await PreferenceLearningService.buildUserProfile(userId);

// Profile contains:
{
  userId,
  clusterId,
  clusterName,
  preferences: {
    budgetRange: { min, max },
    preferredVendorCategories: string[],
    preferredEventTypes: string[],
    stylePreferences: string[],
    priceRangePreference: 'budget' | 'mid-range' | 'premium'
  },
  behaviorPatterns: {
    avgEventBudget,
    avgPlanningTime,
    preferredBookingDay,
    decisionSpeed: 'fast' | 'moderate' | 'careful',
    researchDepth: 'minimal' | 'moderate' | 'thorough'
  },
  confidence: 0-1
}

// Get cluster-based recommendations
const recommendations = await PreferenceLearningService.getClusterBasedRecommendations(
  userId,
  'vendors'  // or 'events', 'budget'
);

// Update preferences with new interaction
await PreferenceLearningService.updatePreferences(userId, {
  type: 'vendor_favorited',
  data: { vendorId, category: 'catering' }
});
```

**Database Tables:**
- `user_activity` - Tracks all user interactions
- `user_preference_clusters` - Cluster definitions
- `user_cluster_assignments` - User-to-cluster mapping

---

### 7. **Integrated ML-Powered Chatbot**

**Location:** `src/services/ml/integratedMLAssistant.ts`

**Technologies:**
- Intent recognition (NLP)
- Entity extraction
- Context-aware responses
- Multi-service integration

**Features:**

**a) Intent Recognition:**
- plan_event
- find_vendor
- gift_recommendation
- budget_planning
- set_reminder
- general_question
- greeting

**b) Entity Extraction:**
- Event type, date, guest count, budget
- Vendor category, location
- Recipient details
- Task type

**c) ML Integration:**
All 6 ML services integrated into one intelligent assistant

**Usage:**
```typescript
import { MLChatbot } from './services/ml';

// Process user message
const response = await MLChatbot.processMessage(
  userId,
  "Plan a birthday party for 50 people with $3000 budget",
  conversationHistory
);

// Response contains:
{
  message: string,              // AI-generated response
  intent: string,               // Detected intent
  actions: [                    // Actionable items
    {
      type: 'create_event',
      label: 'Create Event',
      data: { eventType, guestCount, budget, suggestions }
    }
  ],
  suggestions: string[],        // Quick action suggestions
  mlInsights: {                // ML-powered insights
    userCluster: string,
    personalizedTip: string,
    predictedBudget: number,
    optimalTiming: string
  }
}
```

**Intent Processing Flow:**
```
User Message
    ↓
Intent Recognition (NLP)
    ↓
User Profile Loading (Preference Learning)
    ↓
Intent-Specific Processing:
    - Event Planning → Event Intelligence + Budget Prediction
    - Vendor Search → ML Vendor Ranking
    - Gift Ideas → Hybrid Recommendations
    - Budget → Budget Tiers + Optimization
    - Reminder → Smart Timing
    ↓
ML Insights Addition
    ↓
User Activity Tracking
    ↓
Response with Actions & Suggestions
```

---

## 🗄️ Database Schema

All ML features use the following tables (created in `supabase/migrations/005_ml_features.sql`):

```sql
- gift_interactions          -- Collaborative filtering data
- user_activity             -- General activity tracking
- event_recommendations     -- Cached event plans
- vendor_ml_scores          -- Vendor ranking scores
- budget_predictions        -- Budget predictions
- reminder_optimization     -- Smart reminder data
- user_preference_clusters  -- Cluster definitions
- user_cluster_assignments  -- User clustering
```

---

## 🚀 Integration Guide

### 1. Initialize Services

```typescript
// In your app initialization
import { HybridRecommendationEngine, PreferenceLearningService } from './services/ml';

// Initialize gift recommendation engine
const giftEngine = new HybridRecommendationEngine();
await giftEngine.train(historicalInteractions);

// Build user profile
const userProfile = await PreferenceLearningService.buildUserProfile(userId);
```

### 2. Chatbot Integration

```typescript
// In ChatScreen or ChatContext
import { MLChatbot } from './services/ml';

const handleUserMessage = async (message: string) => {
  const response = await MLChatbot.processMessage(
    userId,
    message,
    conversationHistory
  );
  
  // Display response.message
  // Show response.actions as buttons
  // Display response.suggestions as quick replies
  // Show response.mlInsights in a card
};
```

### 3. Event Planning Screen

```typescript
// In CreateEventScreen
import { EventPlanningService, BudgetMLService } from './services/ml';

const generateEventPlan = async () => {
  const eventPlan = await EventPlanningService.generateEventPlan(eventType, {
    guestCount,
    budget,
    date,
    location
  });
  
  const budgetTiers = await BudgetMLService.generateBudgetTiers(
    eventType,
    guestCount,
    location
  );
  
  // Display suggestions, timeline, checklist, budget tiers
};
```

### 4. Vendor Search Screen

```typescript
// In VendorsScreen
import { VendorMLService } from './services/ml';

const searchVendors = async () => {
  const rankedVendors = await VendorMLService.getMLRankedVendors(
    category,
    {
      eventType,
      guestCount,
      budget,
      eventLocation,
      date
    },
    { limit: 20 }
  );
  
  // Display vendors sorted by ML score
  // Show individual score components
};
```

### 5. Gift Recommendations

```typescript
// In PersonalizedGiftScreen
import { GiftRecommendationService } from './services/giftRecommendationService';

const getGiftIdeas = async (personDescription: string) => {
  // Uses hybrid ML engine internally
  const recommendations = await GiftRecommendationService.getMLEnhancedRecommendations(
    userId,
    personDescription,
    { occasionType, budget, recipientAge }
  );
  
  // Display with match scores and reasoning
};
```

---

## 📊 Performance Considerations

### Caching Strategies

1. **Vendor ML Scores:** Cache for 24 hours
2. **User Profiles:** Cache for 1 hour, refresh on significant activity
3. **Budget Predictions:** Cache for event lifecycle
4. **Event Plans:** Cache per event

### Optimization Tips

1. **Batch Operations:** Load multiple vendor scores at once
2. **Lazy Loading:** Load ML insights only when needed
3. **Background Training:** Train collaborative filtering model in background
4. **Incremental Updates:** Update user profiles incrementally

---

## 🔐 Privacy & Security

1. All personal data encrypted at rest
2. ML models trained on anonymized data
3. User can opt-out of preference learning
4. Data retention policies enforced
5. RLS policies on all ML tables

---

## 🧪 Testing

```typescript
// Test collaborative filtering
const testInteractions = [/* mock data */];
const engine = new HybridRecommendationEngine();
engine.train(testInteractions);
const recs = engine.getRecommendations(testUserId, prefs, gifts);

// Test intent recognition
const intent = await MLChatbot.recognizeIntent("Plan a wedding for 100 guests");
expect(intent.intent).toBe('plan_event');
expect(intent.entities.guestCount).toBe(100);

// Test budget prediction
const prediction = await BudgetMLService.predictBudget('wedding', 100, 'NYC');
expect(prediction.totalPredicted).toBeGreaterThan(0);
```

---

## 📈 Future Enhancements

1. **Deep Learning:** Implement neural networks for better predictions
2. **Real-time Learning:** Update models in real-time
3. **A/B Testing:** Test different ML configurations
4. **Explainable AI:** Provide detailed reasoning for recommendations
5. **Multi-modal Learning:** Incorporate images, voice input
6. **Federated Learning:** Privacy-preserving collaborative learning

---

## 🆘 Troubleshooting

### Low Recommendation Quality
- Ensure sufficient training data (>100 interactions)
- Check if user profile confidence is >0.5
- Verify Groq API key is configured

### Slow Performance
- Enable caching for ML scores
- Reduce batch sizes
- Use background jobs for training

### API Errors
- Check Groq API quota
- Verify database connections
- Review error logs in Supabase

---

## 📚 References

- Groq API: https://console.groq.com/docs
- Collaborative Filtering: https://en.wikipedia.org/wiki/Collaborative_filtering
- K-means Clustering: https://en.wikipedia.org/wiki/K-means_clustering
- Cosine Similarity: https://en.wikipedia.org/wiki/Cosine_similarity

---

## ✅ Implementation Checklist

- [x] Phase 1: Collaborative Filtering for Gift Recommendations
- [x] Phase 2: Event Planning Intelligence with NLP
- [x] Phase 3: Smart Reminder Optimization
- [x] Phase 4: ML-Enhanced Vendor Ranking
- [x] Phase 5: Budget Prediction & Optimization
- [x] Phase 6: User Preference Learning & Clustering
- [x] Phase 7: Integrated ML-Powered Chatbot
- [x] Database migrations for ML tables
- [x] Service integration and exports
- [ ] UI/UX integration
- [ ] Testing and validation
- [ ] Performance optimization
- [ ] Documentation and training

---

**All ML & AI services are now fully implemented and ready for integration!** 🎉
