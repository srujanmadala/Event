import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Input, Badge } from '../../components/ui';
import { createEvent, updateEvent } from '../../store/slices/eventsSlice';
import { BudgetService } from '../../services/budgetService';
import { NotificationService } from '../../services/notificationService';
import { AIService } from '../../services/aiService';
import { EventRecommendationService, EventRecommendations } from '../../services/eventRecommendationService';
import { preferenceLearningService } from '../../services/preferenceLearningService';
import { AppDispatch } from '../../store';
import { theme } from '../../theme';

interface CreateEventScreenProps {
  occasionType?: string;
  personName?: string;
  suggestedDate?: string;
  editEvent?: any;
}

const CreateEventScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useAuth();
  
  const { occasionType, personName, suggestedDate, editEvent } = (route.params as CreateEventScreenProps) || {};
  const isEditing = !!editEvent;

  // Form state
  const [title, setTitle] = useState(editEvent?.title || (personName ? `${personName}'s ${occasionType}` : ''));
  const [description, setDescription] = useState(editEvent?.description || '');
  const [eventDate, setEventDate] = useState(new Date(editEvent?.event_date || suggestedDate || new Date()));
  const [tempDate, setTempDate] = useState('');
  const [tempTime, setTempTime] = useState('');
  const [location, setLocation] = useState(editEvent?.location || '');
  const [occasionTypeState, setOccasionTypeState] = useState(editEvent?.occasion_type || occasionType || 'birthday');
  const [budgetTotal, setBudgetTotal] = useState(editEvent?.budget_total?.toString() || '');
  const [guestCount, setGuestCount] = useState('');
  const [surpriseFlag, setSurpriseFlag] = useState(editEvent?.surprise_flag || false);
  const [participants, setParticipants] = useState<string[]>(editEvent?.participants || []);
  
  // UI state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showOccasionPicker, setShowOccasionPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState<EventRecommendations | null>(null);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  // Occasion types with emojis
  const occasionTypes = [
    { key: 'birthday', label: 'Birthday', emoji: '🎂' },
    { key: 'wedding', label: 'Wedding', emoji: '💒' },
    { key: 'anniversary', label: 'Anniversary', emoji: '💕' },
    { key: 'graduation', label: 'Graduation', emoji: '🎓' },
    { key: 'corporate', label: 'Corporate Event', emoji: '🏢' },
    { key: 'baby_shower', label: 'Baby Shower', emoji: '👶' },
    { key: 'retirement', label: 'Retirement', emoji: '🎊' },
    { key: 'housewarming', label: 'Housewarming', emoji: '🏠' },
    { key: 'other', label: 'Other', emoji: '🎉' },
  ];

  const validateForm = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter an event title');
      return false;
    }
    
    if (!occasionTypeState) {
      Alert.alert('Error', 'Please select an occasion type');
      return false;
    }
    
    if (!eventDate) {
      Alert.alert('Error', 'Please select an event date');
      return false;
    }
    
    if (eventDate < new Date()) {
      Alert.alert('Error', 'Event date cannot be in the past');
      return false;
    }
    
    if (!location.trim()) {
      Alert.alert('Error', 'Please enter a location');
      return false;
    }
    
    if (budgetTotal && isNaN(parseFloat(budgetTotal))) {
      Alert.alert('Error', 'Please enter a valid budget amount');
      return false;
    }
    
    return true;
  };

  const handleGetRecommendations = async () => {
    if (!occasionTypeState || !budgetTotal || !guestCount) {
      Alert.alert('Info', 'Please fill in occasion type, budget, and guest count to get AI recommendations');
      return;
    }

    setLoadingRecommendations(true);
    try {
      const recs = await EventRecommendationService.getEventRecommendations(
        occasionTypeState,
        parseFloat(budgetTotal),
        parseInt(guestCount),
        location || 'Not specified'
      );
      setRecommendations(recs);
      setShowRecommendations(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to get recommendations. Please try again.');
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const eventData = {
        title: title.trim(),
        description: description.trim(),
        event_date: eventDate.toISOString(),
        location: location.trim(),
        occasion_type: occasionTypeState,
        budget_total: budgetTotal ? parseFloat(budgetTotal) : undefined,
        surprise_flag: surpriseFlag,
        participants,
        user_id: user?.id || '1',
        status: 'planning' as const,
      };

      if (isEditing) {
        await dispatch(updateEvent({ ...eventData, id: editEvent.id }));
        Alert.alert('Success', 'Event updated successfully!');
      } else {
        const result = await dispatch(createEvent(eventData));
        
        // Track activity for AI learning
        if (user?.id && budgetTotal) {
          await preferenceLearningService.trackActivity({
            userId: user.id,
            activityType: 'event_created',
            activityData: {
              occasion_type: occasionTypeState,
              budget: parseFloat(budgetTotal),
              guest_count: parseInt(guestCount) || 0,
            },
          });
        }
        
        Alert.alert('Success', 'Event created successfully!');
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title={isEditing ? "Edit Event" : "Create Event"}
        showBack
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>
          <Card style={styles.formCard}>
            <Input
              label="Event Title"
              value={title}
              onChangeText={setTitle}
              placeholder="Enter event title"
              leftIcon="create-outline"
            />

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Occasion Type</Text>
              <TouchableOpacity
                style={styles.occasionSelector}
                onPress={() => setShowOccasionPicker(true)}
              >
                <View style={styles.occasionDisplay}>
                  <Text style={styles.occasionEmoji}>
                    {occasionTypes.find(t => t.key === occasionTypeState)?.emoji}
                  </Text>
                  <Text style={styles.occasionText}>
                    {occasionTypes.find(t => t.key === occasionTypeState)?.label}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={20} color={theme.colors.gray[400]} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Event Date & Time</Text>
              <TouchableOpacity
                style={styles.dateSelector}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={20} color={theme.colors.primary[500]} />
                <View style={styles.dateDisplay}>
                  <Text style={styles.dateText}>
                    {eventDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </Text>
                  <Text style={styles.timeText}>
                    {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.gray[400]} />
              </TouchableOpacity>
            </View>

            <Input
              label="Event Location"
              value={location}
              onChangeText={setLocation}
              placeholder="Enter venue or address"
              leftIcon="location-outline"
            />

            <Input
              label="Description (Optional)"
              value={description}
              onChangeText={setDescription}
              placeholder="Add event description"
              multiline
              numberOfLines={3}
              leftIcon="document-text-outline"
            />

            <Input
              label="Expected Guests (Optional)"
              value={guestCount}
              onChangeText={setGuestCount}
              placeholder="Number of guests"
              keyboardType="numeric"
              leftIcon="people-outline"
            />

            <Input
              label="Budget (Optional)"
              value={budgetTotal}
              onChangeText={setBudgetTotal}
              placeholder="Enter total budget"
              keyboardType="numeric"
              leftIcon="wallet-outline"
            />

            <View style={styles.surpriseToggle}>
              <View style={styles.surpriseInfo}>
                <Text style={styles.surpriseLabel}>Surprise Event</Text>
                <Text style={styles.surpriseSubtext}>Keep event details private</Text>
              </View>
              <Switch
                value={surpriseFlag}
                onValueChange={setSurpriseFlag}
                trackColor={{ false: theme.colors.gray[300], true: theme.colors.warning[200] }}
                thumbColor={surpriseFlag ? theme.colors.warning[500] : theme.colors.gray[400]}
              />
            </View>
          </Card>

          {/* AI Recommendations Button */}
          {!isEditing && budgetTotal && guestCount && (
            <TouchableOpacity
              style={styles.recommendButton}
              onPress={handleGetRecommendations}
              disabled={loadingRecommendations}
            >
              <LinearGradient
                colors={[theme.colors.secondary[500], theme.colors.secondary[600]]}
                style={styles.recommendButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="bulb-outline" size={20} color={theme.colors.white} />
                <Text style={styles.recommendButtonText}>
                  {loadingRecommendations ? 'Loading...' : 'Get AI Recommendations ✨'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* AI Recommendations Section */}
          {showRecommendations && recommendations && (
            <View style={styles.recommendationsSection}>
              <View style={styles.recommendationsHeader}>
                <Ionicons name="bulb" size={24} color={theme.colors.secondary[500]} />
                <Text style={styles.recommendationsTitle}>AI Recommendations</Text>
              </View>

              {/* Themes */}
              <Card style={styles.recommendCard}>
                <Text style={styles.recommendCardTitle}>🎨 Suggested Themes</Text>
                {recommendations.themes.map((themeItem, index) => (
                  <View key={index} style={styles.recommendItem}>
                    <Ionicons name="checkmark-circle" size={16} color={theme.colors.success[500]} />
                    <Text style={styles.recommendText}>{themeItem}</Text>
                  </View>
                ))}
              </Card>

              {/* Venues */}
              <Card style={styles.recommendCard}>
                <Text style={styles.recommendCardTitle}>📍 Venue Suggestions</Text>
                {recommendations.venues.map((venue, index) => (
                  <View key={index} style={styles.recommendItem}>
                    <Ionicons name="location" size={16} color={theme.colors.primary[500]} />
                    <Text style={styles.recommendText}>{venue}</Text>
                  </View>
                ))}
              </Card>

              {/* Decorations */}
              <Card style={styles.recommendCard}>
                <Text style={styles.recommendCardTitle}>✨ Decoration Ideas</Text>
                {recommendations.decorations.map((decoration, index) => (
                  <View key={index} style={styles.recommendItem}>
                    <Ionicons name="star" size={16} color={theme.colors.warning[500]} />
                    <Text style={styles.recommendText}>{decoration}</Text>
                  </View>
                ))}
              </Card>

              {/* Vendors */}
              <Card style={styles.recommendCard}>
                <Text style={styles.recommendCardTitle}>🤝 Recommended Vendors</Text>
                {recommendations.vendors.map((vendor, index) => (
                  <View key={index} style={styles.vendorItem}>
                    <View style={styles.vendorInfo}>
                      <Text style={styles.vendorCategory}>{vendor.category}</Text>
                      <Text style={styles.vendorName}>{vendor.name}</Text>
                    </View>
                    <View style={styles.vendorCost}>
                      <Text style={styles.vendorCostText}>{vendor.estimatedCost}</Text>
                      <View style={[
                        styles.priorityBadge,
                        vendor.priority === 'high' && styles.priorityBadgeHigh,
                        vendor.priority === 'medium' && styles.priorityBadgeMedium,
                      ]}>
                        <Text style={styles.priorityBadgeText}>{vendor.priority}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </Card>

              {/* Budget Breakdown */}
              <Card style={styles.recommendCard}>
                <Text style={styles.recommendCardTitle}>💰 Budget Optimization</Text>
                <View style={styles.budgetTotal}>
                  <Text style={styles.budgetTotalLabel}>Total Budget:</Text>
                  <Text style={styles.budgetTotalAmount}>${recommendations.budgetBreakdown.total}</Text>
                </View>
                {recommendations.budgetBreakdown.categories.map((cat, index) => (
                  <View key={index} style={styles.budgetCategory}>
                    <View style={styles.budgetCategoryInfo}>
                      <Text style={styles.budgetCategoryName}>{cat.category}</Text>
                      <Text style={styles.budgetCategoryPercent}>{cat.percentage}%</Text>
                    </View>
                    <View style={styles.budgetBar}>
                      <View 
                        style={[
                          styles.budgetBarFill, 
                          { width: `${cat.percentage}%` }
                        ]} 
                      />
                    </View>
                    <Text style={styles.budgetCategoryAmount}>${cat.amount}</Text>
                  </View>
                ))}
                <View style={styles.budgetSuggestions}>
                  <Text style={styles.budgetSuggestionsTitle}>💡 Tips:</Text>
                  {recommendations.budgetBreakdown.suggestions.map((suggestion, index) => (
                    <Text key={index} style={styles.budgetSuggestionText}>• {suggestion}</Text>
                  ))}
                </View>
              </Card>
            </View>
          )}

          <Button
            title={isEditing ? "Update Event" : "Create Event"}
            onPress={handleSave}
            loading={loading}
            style={styles.saveButton}
          />
        </View>
      </ScrollView>

      {/* Date Picker Modal */}
      <Modal
        visible={showDatePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.datePickerModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date & Time</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.dateInputs}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date</Text>
                <Input
                  value={tempDate || eventDate.toISOString().split('T')[0]}
                  onChangeText={(text) => {
                    setTempDate(text);
                    // Try to parse the date
                    const parsedDate = new Date(text);
                    if (!isNaN(parsedDate.getTime())) {
                      const newDate = new Date(eventDate);
                      newDate.setFullYear(parsedDate.getFullYear());
                      newDate.setMonth(parsedDate.getMonth());
                      newDate.setDate(parsedDate.getDate());
                      setEventDate(newDate);
                    }
                  }}
                  placeholder="YYYY-MM-DD"
                  leftIcon="calendar-outline"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Time</Text>
                <Input
                  value={tempTime || eventDate.toTimeString().slice(0, 5)}
                  onChangeText={(text) => {
                    setTempTime(text);
                    // Try to parse the time
                    const [hours, minutes] = text.split(':').map(Number);
                    if (!isNaN(hours) && !isNaN(minutes)) {
                      const newDate = new Date(eventDate);
                      newDate.setHours(hours);
                      newDate.setMinutes(minutes);
                      setEventDate(newDate);
                    }
                  }}
                  placeholder="HH:MM"
                  leftIcon="time-outline"
                />
              </View>
            </View>
            
            <Button
              title="Done"
              onPress={() => {
                setTempDate('');
                setTempTime('');
                setShowDatePicker(false);
              }}
              style={styles.modalButton}
            />
          </View>
        </View>
      </Modal>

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
              <Text style={styles.modalTitle}>Select Occasion Type</Text>
              <TouchableOpacity onPress={() => setShowOccasionPicker(false)}>
                <Ionicons name="close" size={24} color={theme.colors.gray[500]} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={occasionTypes}
              keyExtractor={(item) => item.key}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.occasionOption,
                    item.key === occasionTypeState && styles.occasionOptionSelected,
                  ]}
                  onPress={() => {
                    setOccasionTypeState(item.key);
                    setShowOccasionPicker(false);
                  }}
                >
                  <Text style={styles.occasionOptionEmoji}>{item.emoji}</Text>
                  <Text style={styles.occasionOptionText}>{item.label}</Text>
                  {item.key === occasionTypeState && (
                    <Ionicons name="checkmark" size={20} color={theme.colors.primary[500]} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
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
    marginBottom: theme.spacing[6],
  },
  inputGroup: {
    gap: theme.spacing[2],
  },
  inputLabel: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  occasionSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.white,
  },
  occasionDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
  },
  occasionEmoji: {
    fontSize: 24,
  },
  occasionText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.white,
    gap: theme.spacing[3],
  },
  dateDisplay: {
    flex: 1,
  },
  dateText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  timeText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  surpriseToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing[2],
  },
  surpriseInfo: {
    flex: 1,
  },
  surpriseLabel: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  surpriseSubtext: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  recommendButton: {
    marginBottom: theme.spacing[4],
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  recommendButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing[4],
    gap: theme.spacing[2],
  },
  recommendButtonText: {
    ...theme.typography.styles.body1,
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.medium,
  },
  recommendationsSection: {
    marginBottom: theme.spacing[6],
  },
  recommendationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[4],
  },
  recommendationsTitle: {
    ...theme.typography.styles.h3,
    color: theme.colors.text.primary,
  },
  recommendCard: {
    marginBottom: theme.spacing[3],
    padding: theme.spacing[4],
  },
  recommendCardTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
  },
  recommendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    paddingVertical: theme.spacing[2],
  },
  recommendText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    flex: 1,
  },
  vendorItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  vendorInfo: {
    flex: 1,
  },
  vendorCategory: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
  },
  vendorName: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  vendorCost: {
    alignItems: 'flex-end',
    gap: theme.spacing[1],
  },
  vendorCostText: {
    ...theme.typography.styles.body1,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.bold,
  },
  priorityBadge: {
    paddingVertical: theme.spacing[1],
    paddingHorizontal: theme.spacing[2],
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.gray[200],
  },
  priorityBadgeHigh: {
    backgroundColor: theme.colors.error[100],
  },
  priorityBadgeMedium: {
    backgroundColor: theme.colors.warning[100],
  },
  priorityBadgeText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
    textTransform: 'capitalize',
  },
  budgetTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
    marginBottom: theme.spacing[3],
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[500],
  },
  budgetTotalLabel: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
  },
  budgetTotalAmount: {
    ...theme.typography.styles.h3,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.bold,
  },
  budgetCategory: {
    marginBottom: theme.spacing[3],
  },
  budgetCategoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing[1],
  },
  budgetCategoryName: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  budgetCategoryPercent: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  budgetBar: {
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing[1],
  },
  budgetBarFill: {
    height: '100%',
    backgroundColor: theme.colors.primary[500],
  },
  budgetCategoryAmount: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  budgetSuggestions: {
    marginTop: theme.spacing[4],
    padding: theme.spacing[3],
    backgroundColor: theme.colors.secondary[50],
    borderRadius: theme.borderRadius.md,
  },
  budgetSuggestionsTitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.bold,
    marginBottom: theme.spacing[2],
  },
  budgetSuggestionText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[1],
    lineHeight: 18,
  },
  saveButton: {
    marginBottom: theme.spacing[8],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: theme.borderRadius.lg,
    borderTopRightRadius: theme.borderRadius.lg,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  modalTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.bold,
  },
  occasionOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[3],
  },
  occasionOptionSelected: {
    backgroundColor: theme.colors.primary[50],
  },
  occasionOptionEmoji: {
    fontSize: 24,
  },
  occasionOptionText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    flex: 1,
  },
  datePickerModal: {
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: theme.borderRadius.lg,
    borderTopRightRadius: theme.borderRadius.lg,
    padding: theme.spacing[6],
  },
  dateInputs: {
    gap: theme.spacing[4],
    marginVertical: theme.spacing[6],
  },
  modalButton: {
    marginTop: theme.spacing[4],
  },
});

export default CreateEventScreen;
