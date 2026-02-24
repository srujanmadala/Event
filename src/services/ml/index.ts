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
