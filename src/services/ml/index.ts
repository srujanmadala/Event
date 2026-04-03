/**
 * ML Services Index
 * Central export point for all ML and AI services
 */

// Collaborative Filtering & Hybrid Recommendations
export {
  CollaborativeFilteringEngine,
  ContentBasedFilteringEngine,
  HybridRecommendationEngine,
  type UserGiftInteraction,
  type GiftFeatures,
} from './collaborativeFiltering';

// Gift Interaction Tracking
export {
  giftInteractionService,
  type InteractionType,
  type GiftInteractionInput,
} from './giftInteractionService';

// ML Seed Data Service
export { mlSeedDataService } from './seedDataService';

// Smart Reminder Optimization
export {
  SmartReminderOptimizer,
  SmartReminderService,
  type UserBehaviorPattern,
  type ReminderPriority,
  type OptimalReminderTime,
} from './smartReminderOptimization';

// Vendor ML Ranking
export {
  VendorRecommendationEngine,
  VendorMLService,
  type VendorMLScore,
  type VendorReview,
} from './vendorRankingEngine';

// Budget Prediction & Optimization
export {
  BudgetPredictionEngine,
  BudgetMLService,
  type BudgetPrediction,
  type BudgetTier,
  type OptimizedBudget,
} from './budgetPrediction';

// User Preference Learning
export {
  UserPreferenceLearningEngine,
  PreferenceLearningService,
  type UserPreferenceProfile,
  type UserCluster,
} from './userPreferenceLearning';

// Integrated ML Assistant
export {
  IntegratedMLAssistant,
  MLChatbot,
  type IntentRecognitionResult,
  type MLEnhancedResponse,
} from './integratedMLAssistant';

// Enhanced NLP Service
export {
  enhancedNLPService,
  type NLPResult,
  type Entity,
  type ConversationContext,
} from './enhancedNLPService';

// ML Feedback Service
export {
  mlFeedbackService,
  type RecommendationFeedback,
  type FeedbackType,
  type ModelWeights,
} from './feedbackService';

// NLP Recommendation Engine
export {
  nlpRecommendationEngine,
  getRecommendations,
  getRecommendationsJSON,
  type ExtractedFeatures,
  type ProductRecommendation,
  type RecommendationOutput,
} from './nlpRecommendationEngine';
