import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Input } from '../../components/ui';
import { GiftRecommendationService, GiftRecommendation, NLPAnalysis } from '../../services/giftRecommendationService';
import { useAuth } from '../../contexts/AuthContext';
import { theme } from '../../theme';

interface RouteParams {
  occasionType?: string;
  budget?: number;
  eventId?: string;
}

const PersonalizedGiftScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const routeParams = (route.params as RouteParams) || {};
  const eventId = routeParams.eventId;

  const [personDescription, setPersonDescription] = useState('');
  const [relationship, setRelationship] = useState('');
  const [budget, setBudget] = useState<string>(String(routeParams.budget || 100));
  const [occasionType, setOccasionType] = useState<string>(routeParams.occasionType || 'birthday');
  const [showOccasionPicker, setShowOccasionPicker] = useState(false);
  const [gifts, setGifts] = useState<GiftRecommendation[]>([]);
  const [nlpAnalysis, setNlpAnalysis] = useState<NLPAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const occasionTypes = [
    { value: 'birthday', label: 'Birthday' },
    { value: 'anniversary', label: 'Anniversary' },
    { value: 'wedding', label: 'Wedding' },
    { value: 'graduation', label: 'Graduation' },
    { value: 'baby_shower', label: 'Baby Shower' },
    { value: 'holiday', label: 'Holiday' },
    { value: 'general', label: 'General' },
  ];

  const handleGetRecommendations = async () => {
    if (!personDescription.trim()) {
      Alert.alert('Required', 'Please describe the person you want to find a gift for');
      return;
    }

    const budgetNum = parseFloat(budget) || 100;
    if (isNaN(budgetNum) || budgetNum <= 0) {
      Alert.alert('Invalid Budget', 'Please enter a valid budget amount');
      return;
    }

    setLoading(true);
    setShowResults(false);
    
    try {
      console.log('Getting recommendations with:', {
        personDescription,
        occasionType,
        budget: budgetNum,
        relationship,
      });

      // Get AI-powered recommendations with NLP analysis
      const recommendations = await GiftRecommendationService.getGiftRecommendations(
        personDescription,
        {
          occasionType,
          budget: budgetNum,
          relationship: relationship || undefined,
        }
      );

      console.log('Received recommendations:', recommendations.length);

      // Get NLP analysis (only if we have valid recommendations)
      let analysis: NLPAnalysis | null = null;
      if (recommendations.length > 0) {
        try {
          analysis = await GiftRecommendationService.analyzePersonDescription(
            personDescription,
            {
              occasionType,
              budget: budgetNum,
              relationship: relationship || undefined,
            }
          );
          
          // Filter out error messages from analysis
          if (analysis?.semanticInsights) {
            const isError = analysis.semanticInsights.toLowerCase().includes('apologize') || 
                           analysis.semanticInsights.toLowerCase().includes('error') ||
                           analysis.semanticInsights.toLowerCase().includes('could not generate');
            if (isError) {
              console.warn('Filtering out error message from analysis');
              analysis = null;
            }
          }
        } catch (error) {
          console.warn('Failed to get NLP analysis:', error);
        }
      }

      setGifts(recommendations);
      setNlpAnalysis(analysis);
      setShowResults(true);
    } catch (error: any) {
      console.error('Error getting recommendations:', error);
      
      // Show more specific error message
      let errorMessage = 'Failed to get gift recommendations. ';
      if (error.message?.includes('quota') || error.message?.includes('quota exceeded')) {
        errorMessage += 'The AI service is currently at capacity. Please try again in a few minutes.';
      } else if (error.message?.includes('API')) {
        errorMessage += 'There was an issue connecting to the AI service. Please check your internet connection and try again.';
      } else {
        errorMessage += 'Please try again or provide more details about the person.';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderNLPInsights = () => {
    if (!nlpAnalysis) return null;

    const semanticInsights = nlpAnalysis.semanticInsights;
    const extractedEntities = nlpAnalysis.extractedEntities;
    const interests = extractedEntities?.interests;
    const personalityTraits = extractedEntities?.personalityTraits;

    return (
      <Card style={styles.analysisCard}>
        <View style={styles.analysisHeader}>
          <Ionicons name="analytics" size={24} color={theme.colors.primary[500]} />
          <Text style={styles.analysisTitle}>AI Analysis</Text>
        </View>
        
        {semanticInsights != null && String(semanticInsights).length > 0 && (
          <Text style={styles.insightText}>{String(semanticInsights)}</Text>
        )}

        {extractedEntities != null && (
          <View style={styles.entitiesContainer}>
            {Array.isArray(interests) && interests.length > 0 && (
              <View style={styles.entityRow}>
                <Text style={styles.entityLabel}>Interests:</Text>
                <View style={styles.entityTags}>
                  {interests
                    .filter((interest): interest is string => typeof interest === 'string' && interest.length > 0)
                    .map((interest, idx) => (
                      <View key={idx} style={styles.entityTag}>
                        <Text style={styles.entityTagText}>{String(interest)}</Text>
                      </View>
                    ))}
                </View>
              </View>
            )}
            
            {Array.isArray(personalityTraits) && personalityTraits.length > 0 && (
              <View style={styles.entityRow}>
                <Text style={styles.entityLabel}>Personality:</Text>
                <View style={styles.entityTags}>
                  {personalityTraits
                    .filter((trait): trait is string => typeof trait === 'string' && trait.length > 0)
                    .map((trait, idx) => (
                      <View key={idx} style={styles.entityTag}>
                        <Text style={styles.entityTagText}>{String(trait)}</Text>
                      </View>
                    ))}
                </View>
              </View>
            )}
          </View>
        )}
      </Card>
    );
  };

  const renderGiftCard = (item: GiftRecommendation, index: number) => {
    const matchPercentage = item.matchScore ? Math.round((item.matchScore / 50) * 100) : 0;
    
    // Safely extract breakdown values with proper defaults
    const breakdown = item.relevanceBreakdown || {};
    const interestsMatch = Number(breakdown.interestsMatch) || 0;
    const personalityFit = Number(breakdown.personalityFit) || 0;
    const relationshipAppropriate = Number(breakdown.relationshipAppropriate) || 0;
    const occasionSuitable = breakdown.occasionSuitable !== undefined ? Number(breakdown.occasionSuitable) : undefined;
    const budgetAligned = breakdown.budgetAligned !== undefined ? Number(breakdown.budgetAligned) : undefined;

    return (
      <Card key={item.id || `gift-${index}`} style={styles.giftCard}>
        <View style={styles.giftHeader}>
          <View style={styles.giftRank}>
            <View style={styles.rankBadge}>
              <Text style={styles.rankNumber}>#{index + 1}</Text>
            </View>
            {item.matchScore != null && item.matchScore > 0 && (
              <View style={styles.matchScoreBadge}>
                <Ionicons name="star" size={12} color={theme.colors.warning[500]} />
                <Text style={styles.matchScoreText}>{matchPercentage}% Match</Text>
              </View>
            )}
          </View>
          {item.category != null && String(item.category).length > 0 && (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{String(item.category)}</Text>
            </View>
          )}
        </View>

        <View style={styles.giftContent}>
          <Text style={styles.giftName}>{String(item.name || 'Gift')}</Text>
          <Text style={styles.giftDescription}>{String(item.description || 'No description available')}</Text>

          {item.reasoning != null && String(item.reasoning).length > 0 && (
            <View style={styles.reasoningContainer}>
              <Ionicons name="bulb" size={16} color={theme.colors.primary[500]} />
              <Text style={styles.reasoningText}>{String(item.reasoning)}</Text>
            </View>
          )}

          {item.relevanceBreakdown != null && (
            <View style={styles.breakdownContainer}>
              <Text style={styles.breakdownTitle}>Match Breakdown:</Text>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Interests:</Text>
                <View style={styles.scoreBar}>
                  <View 
                    style={[
                      styles.scoreFill, 
                      { width: `${interestsMatch * 10}%`, backgroundColor: theme.colors.success[500] }
                    ]} 
                  />
                </View>
                <Text style={styles.scoreText}>{interestsMatch}/10</Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Personality:</Text>
                <View style={styles.scoreBar}>
                  <View 
                    style={[
                      styles.scoreFill, 
                      { width: `${personalityFit * 10}%`, backgroundColor: theme.colors.primary[500] }
                    ]} 
                  />
                </View>
                <Text style={styles.scoreText}>{personalityFit}/10</Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Relationship:</Text>
                <View style={styles.scoreBar}>
                  <View 
                    style={[
                      styles.scoreFill, 
                      { width: `${relationshipAppropriate * 10}%`, backgroundColor: theme.colors.primary[400] }
                    ]} 
                  />
                </View>
                <Text style={styles.scoreText}>{relationshipAppropriate}/10</Text>
              </View>
              {occasionSuitable !== undefined && (
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Occasion:</Text>
                  <View style={styles.scoreBar}>
                    <View 
                      style={[
                        styles.scoreFill, 
                        { width: `${occasionSuitable * 10}%`, backgroundColor: theme.colors.primary[300] }
                      ]} 
                    />
                  </View>
                  <Text style={styles.scoreText}>{occasionSuitable}/10</Text>
                </View>
              )}
              {budgetAligned !== undefined && (
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Budget:</Text>
                  <View style={styles.scoreBar}>
                    <View 
                      style={[
                        styles.scoreFill, 
                        { width: `${budgetAligned * 10}%`, backgroundColor: theme.colors.success[400] }
                      ]} 
                    />
                  </View>
                  <Text style={styles.scoreText}>{budgetAligned}/10</Text>
                </View>
              )}
            </View>
          )}
        </View>

        <View style={styles.giftFooter}>
          <View style={styles.priceContainer}>
            <Text style={styles.giftPrice}>${String(item.price || 0)}</Text>
            <Text style={styles.giftCategory}>{String(item.category || 'General')}</Text>
          </View>
          <Button
            title="Select Gift"
            onPress={() => {
              Alert.alert('Gift Selected', `Added "${String(item.name || 'Gift')}" to your event checklist!`);
            }}
            size="sm"
            icon="checkmark-circle"
          />
        </View>
      </Card>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        title="Personalized Gift Finder"
        subtitle="AI-powered NLP gift recommendations"
        showBack
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {!showResults ? (
          <View style={styles.formContainer}>
            <Card style={styles.formCard}>
              <Text style={styles.formTitle}>Describe the Person</Text>
              <Text style={styles.formSubtitle}>
                Tell us about the person you want to find a gift for. Include details like:
              </Text>
              
              <View style={styles.hintList}>
                <Text style={styles.hintItem}>• Age, relationship, and interests</Text>
                <Text style={styles.hintItem}>• Personality traits and hobbies</Text>
                <Text style={styles.hintItem}>• Lifestyle and preferences</Text>
                <Text style={styles.hintItem}>• Any specific likes or dislikes</Text>
              </View>

              <Input
                label="Person Description"
                value={personDescription}
                onChangeText={setPersonDescription}
                placeholder="e.g., My 30-year-old sister who loves reading, coffee, and yoga. She's creative, introverted, and values experiences over material things..."
                multiline
                numberOfLines={6}
                style={styles.descriptionInput}
              />

              <Input
                label="Relationship (Optional)"
                value={relationship}
                onChangeText={setRelationship}
                placeholder="e.g., Sister, Friend, Colleague, Partner"
              />

              <View style={styles.inputRow}>
                <View style={styles.inputHalf}>
                  <Text style={styles.inputLabel}>Occasion Type</Text>
                  <TouchableOpacity
                    style={styles.pickerButton}
                    onPress={() => setShowOccasionPicker(true)}
                  >
                    <Text style={styles.pickerButtonText}>
                      {occasionTypes.find(o => o.value === occasionType)?.label || occasionType}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color={theme.colors.text.secondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputHalf}>
                  <Input
                    label="Budget ($)"
                    value={budget}
                    onChangeText={setBudget}
                    placeholder="100"
                    keyboardType="numeric"
                    style={styles.budgetInput}
                  />
                </View>
              </View>

              <Button
                title="Get AI Recommendations"
                onPress={handleGetRecommendations}
                loading={loading}
                style={styles.submitButton}
                icon="sparkles"
              />
            </Card>
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            {renderNLPInsights()}

            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>
                {gifts.length} Personalized Recommendations
              </Text>
              <Text style={styles.resultsSubtitle}>
                Ranked by AI match score using NLP analysis
              </Text>
            </View>

            {gifts.map((gift, index) => renderGiftCard(gift, index))}

            <Button
              title="Try Another Description"
              onPress={() => {
                setShowResults(false);
                setGifts([]);
                setNlpAnalysis(null);
              }}
              variant="outline"
              style={styles.resetButton}
            />
          </View>
        )}
      </ScrollView>

      {/* Occasion Type Picker Modal */}
      <Modal
        visible={showOccasionPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowOccasionPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Occasion</Text>
              <TouchableOpacity onPress={() => setShowOccasionPicker(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {occasionTypes.map((occasion) => (
                <TouchableOpacity
                  key={occasion.value}
                  style={[
                    styles.occasionOption,
                    occasionType === occasion.value && styles.occasionOptionSelected,
                  ]}
                  onPress={() => {
                    setOccasionType(occasion.value);
                    setShowOccasionPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.occasionOptionText,
                      occasionType === occasion.value && styles.occasionOptionTextSelected,
                    ]}
                  >
                    {occasion.label}
                  </Text>
                  {occasionType === occasion.value && (
                    <Ionicons name="checkmark" size={20} color={theme.colors.primary[500]} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  content: {
    flex: 1,
  },
  formContainer: {
    padding: theme.spacing[4],
  },
  formCard: {
    gap: theme.spacing[4],
  },
  formTitle: {
    ...theme.typography.styles.h3,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
  },
  formSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[3],
  },
  hintList: {
    marginBottom: theme.spacing[4],
    paddingLeft: theme.spacing[2],
  },
  hintItem: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[1],
  },
  descriptionInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  contextInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: theme.spacing[3],
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.md,
  },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  contextText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  submitButton: {
    marginTop: theme.spacing[2],
  },
  resultsContainer: {
    padding: theme.spacing[4],
  },
  analysisCard: {
    marginBottom: theme.spacing[4],
    padding: theme.spacing[4],
  },
  analysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[3],
  },
  analysisTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
  },
  insightText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[3],
    lineHeight: 22,
  },
  entitiesContainer: {
    gap: theme.spacing[2],
  },
  entityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  entityLabel: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  entityTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[1],
  },
  entityTag: {
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    backgroundColor: theme.colors.primary[100],
    borderRadius: theme.borderRadius.full,
  },
  entityTagText: {
    ...theme.typography.styles.caption,
    color: theme.colors.primary[700],
  },
  resultsHeader: {
    marginBottom: theme.spacing[4],
  },
  resultsTitle: {
    ...theme.typography.styles.h3,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  resultsSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  giftCard: {
    marginBottom: theme.spacing[4],
    padding: theme.spacing[4],
    borderRadius: theme.borderRadius.lg,
    shadowColor: theme.colors.gray[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  giftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[3],
    paddingBottom: theme.spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  giftRank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankNumber: {
    ...theme.typography.styles.h4,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.bold,
  },
  categoryBadge: {
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    backgroundColor: theme.colors.gray[100],
    borderRadius: theme.borderRadius.full,
  },
  categoryBadgeText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  giftContent: {
    marginBottom: theme.spacing[3],
  },
  matchScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    backgroundColor: theme.colors.warning[100],
    borderRadius: theme.borderRadius.full,
  },
  matchScoreText: {
    ...theme.typography.styles.caption,
    color: theme.colors.warning[700],
    fontWeight: theme.typography.fontWeight.medium,
  },
  giftName: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
  },
  giftDescription: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[3],
    lineHeight: 22,
  },
  reasoningContainer: {
    flexDirection: 'row',
    gap: theme.spacing[2],
    padding: theme.spacing[3],
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing[3],
  },
  reasoningText: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[900],
    flex: 1,
    lineHeight: 20,
  },
  breakdownContainer: {
    marginBottom: theme.spacing[3],
    padding: theme.spacing[3],
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.md,
  },
  breakdownTitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
    marginBottom: theme.spacing[2],
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[2],
  },
  breakdownLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    width: 80,
  },
  scoreBar: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },
  scoreText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    width: 30,
    textAlign: 'right',
  },
  giftFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  priceContainer: {
    flex: 1,
  },
  giftPrice: {
    ...theme.typography.styles.h4,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.bold,
    marginBottom: theme.spacing[0.5],
  },
  giftCategory: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textTransform: 'capitalize',
  },
  resetButton: {
    marginTop: theme.spacing[2],
    marginBottom: theme.spacing[4],
  },
  inputRow: {
    flexDirection: 'row',
    gap: theme.spacing[3],
    marginBottom: theme.spacing[2],
  },
  inputHalf: {
    flex: 1,
  },
  inputLabel: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
    marginBottom: theme.spacing[1],
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[3],
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    borderRadius: theme.borderRadius.md,
    minHeight: 48,
  },
  pickerButtonText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    flex: 1,
  },
  budgetInput: {
    marginTop: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.background.primary,
    borderTopLeftRadius: theme.borderRadius.lg,
    borderTopRightRadius: theme.borderRadius.lg,
    maxHeight: '70%',
    paddingBottom: theme.spacing[4],
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  modalTitle: {
    ...theme.typography.styles.h3,
    color: theme.colors.text.primary,
  },
  occasionOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  occasionOptionSelected: {
    backgroundColor: theme.colors.primary[50],
  },
  occasionOptionText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
  },
  occasionOptionTextSelected: {
    color: theme.colors.primary[700],
    fontWeight: theme.typography.fontWeight.medium,
  },
});

export default PersonalizedGiftScreen;

