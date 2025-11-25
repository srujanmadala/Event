import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, Card } from '../../components/ui';
import { theme } from '../../theme';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Preferences {
  eventTypes: string[];
  budgetMin: string;
  budgetMax: string;
  locations: string[];
  guestCount: string;
  vendorCategories: string[];
  priceRange: 'low' | 'medium' | 'high';
  aiAssistance: 'low' | 'medium' | 'high';
}

const EVENT_TYPES = [
  { id: 'birthday', label: 'Birthday', icon: '🎂' },
  { id: 'wedding', label: 'Wedding', icon: '💒' },
  { id: 'anniversary', label: 'Anniversary', icon: '💝' },
  { id: 'corporate', label: 'Corporate', icon: '💼' },
  { id: 'graduation', label: 'Graduation', icon: '🎓' },
  { id: 'baby_shower', label: 'Baby Shower', icon: '👶' },
];

const VENDOR_CATEGORIES = [
  { id: 'catering', label: 'Catering', icon: '🍽️' },
  { id: 'photography', label: 'Photography', icon: '📸' },
  { id: 'florist', label: 'Florist', icon: '💐' },
  { id: 'venue', label: 'Venue', icon: '🏛️' },
  { id: 'entertainment', label: 'Entertainment', icon: '🎵' },
  { id: 'decoration', label: 'Decoration', icon: '🎨' },
];

const OnboardingPreferencesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  
  const [preferences, setPreferences] = useState<Preferences>({
    eventTypes: [],
    budgetMin: '0',
    budgetMax: '10000',
    locations: [],
    guestCount: '50',
    vendorCategories: [],
    priceRange: 'medium',
    aiAssistance: 'medium',
  });

  const [locationInput, setLocationInput] = useState('');

  const toggleSelection = (field: keyof Preferences, value: string) => {
    const current = preferences[field] as string[];
    if (current.includes(value)) {
      setPreferences({
        ...preferences,
        [field]: current.filter(item => item !== value),
      });
    } else {
      setPreferences({
        ...preferences,
        [field]: [...current, value],
      });
    }
  };

  const addLocation = () => {
    if (locationInput.trim()) {
      setPreferences({
        ...preferences,
        locations: [...preferences.locations, locationInput.trim()],
      });
      setLocationInput('');
    }
  };

  const removeLocation = (location: string) => {
    setPreferences({
      ...preferences,
      locations: preferences.locations.filter(loc => loc !== location),
    });
  };

  const handleSave = async () => {
    if (preferences.eventTypes.length === 0) {
      Alert.alert('Required', 'Please select at least one event type');
      return;
    }

    setLoading(true);
    try {
      if (supabase && user) {
        await supabase
          .from('users')
          .update({
            profile_preferences: {
              ai_assistance_level: preferences.aiAssistance,
              notification_preferences: {
                email: true,
                push: true,
                sms: false,
              },
              event_preferences: {
                preferred_event_types: preferences.eventTypes,
                budget_range: {
                  min: parseInt(preferences.budgetMin) || 0,
                  max: parseInt(preferences.budgetMax) || 10000,
                },
                preferred_locations: preferences.locations,
                typical_guest_count: parseInt(preferences.guestCount) || 50,
              },
              vendor_preferences: {
                preferred_categories: preferences.vendorCategories,
                price_range_preference: preferences.priceRange,
              },
            },
            onboarding_completed: true,
          })
          .eq('id', user.id);
      }

      Alert.alert('Success', 'Your preferences have been saved!', [
        { text: 'OK', onPress: () => navigation.navigate('Main' as never) },
      ]);
    } catch (error) {
      console.error('Error saving preferences:', error);
      Alert.alert('Error', 'Failed to save preferences. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>What types of events do you plan?</Text>
      <Text style={styles.stepSubtitle}>Select all that apply</Text>
      
      <View style={styles.optionsGrid}>
        {EVENT_TYPES.map(type => (
          <TouchableOpacity
            key={type.id}
            style={[
              styles.optionCard,
              preferences.eventTypes.includes(type.id) && styles.optionCardSelected,
            ]}
            onPress={() => toggleSelection('eventTypes', type.id)}
          >
            <Text style={styles.optionIcon}>{type.icon}</Text>
            <Text style={styles.optionLabel}>{type.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>What's your typical budget range?</Text>
      
      <Card style={styles.budgetCard}>
        <Input
          label="Minimum Budget ($)"
          value={preferences.budgetMin}
          onChangeText={(value) => setPreferences({ ...preferences, budgetMin: value })}
          keyboardType="numeric"
          placeholder="0"
        />
        
        <Input
          label="Maximum Budget ($)"
          value={preferences.budgetMax}
          onChangeText={(value) => setPreferences({ ...preferences, budgetMax: value })}
          keyboardType="numeric"
          placeholder="10000"
        />

        <Input
          label="Typical Guest Count"
          value={preferences.guestCount}
          onChangeText={(value) => setPreferences({ ...preferences, guestCount: value })}
          keyboardType="numeric"
          placeholder="50"
        />
      </Card>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Where do you usually host events?</Text>
      
      <Card style={styles.locationCard}>
        <View style={styles.locationInput}>
          <Input
            value={locationInput}
            onChangeText={setLocationInput}
            placeholder="Enter city or venue"
            onSubmitEditing={addLocation}
          />
          <Button
            title="Add"
            onPress={addLocation}
            style={styles.addButton}
          />
        </View>

        <View style={styles.locationList}>
          {preferences.locations.map((location, index) => (
            <View key={index} style={styles.locationChip}>
              <Text style={styles.locationText}>{location}</Text>
              <TouchableOpacity onPress={() => removeLocation(location)}>
                <Ionicons name="close-circle" size={20} color={theme.colors.error[500]} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>What vendors do you need?</Text>
      <Text style={styles.stepSubtitle}>Select your preferred categories</Text>
      
      <View style={styles.optionsGrid}>
        {VENDOR_CATEGORIES.map(category => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.optionCard,
              preferences.vendorCategories.includes(category.id) && styles.optionCardSelected,
            ]}
            onPress={() => toggleSelection('vendorCategories', category.id)}
          >
            <Text style={styles.optionIcon}>{category.icon}</Text>
            <Text style={styles.optionLabel}>{category.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.stepTitle}>Price Range Preference</Text>
      <View style={styles.priceRangeContainer}>
        {(['low', 'medium', 'high'] as const).map(range => (
          <TouchableOpacity
            key={range}
            style={[
              styles.priceRangeButton,
              preferences.priceRange === range && styles.priceRangeButtonSelected,
            ]}
            onPress={() => setPreferences({ ...preferences, priceRange: range })}
          >
            <Text style={[
              styles.priceRangeText,
              preferences.priceRange === range && styles.priceRangeTextSelected,
            ]}>
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep5 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>AI Assistance Level</Text>
      <Text style={styles.stepSubtitle}>How much help do you want from our AI?</Text>
      
      <Card style={styles.aiCard}>
        {(['low', 'medium', 'high'] as const).map(level => (
          <TouchableOpacity
            key={level}
            style={[
              styles.aiOption,
              preferences.aiAssistance === level && styles.aiOptionSelected,
            ]}
            onPress={() => setPreferences({ ...preferences, aiAssistance: level })}
          >
            <View style={styles.aiOptionContent}>
              <Text style={styles.aiOptionTitle}>
                {level === 'low' && '🔕 Minimal'}
                {level === 'medium' && '🔔 Balanced'}
                {level === 'high' && '🤖 Maximum'}
              </Text>
              <Text style={styles.aiOptionDescription}>
                {level === 'low' && 'Basic suggestions only'}
                {level === 'medium' && 'Smart recommendations'}
                {level === 'high' && 'Proactive assistance'}
              </Text>
            </View>
            {preferences.aiAssistance === level && (
              <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary[500]} />
            )}
          </TouchableOpacity>
        ))}
      </Card>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Set Your Preferences</Text>
        <Text style={styles.headerSubtitle}>Step {step} of 5</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(step / 5) * 100}%` }]} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
        {step === 5 && renderStep5()}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          {step > 1 && (
            <Button
              title="Back"
              onPress={() => setStep(step - 1)}
              variant="outline"
              style={styles.footerButton}
            />
          )}
          {step < 5 ? (
            <Button
              title="Next"
              onPress={() => setStep(step + 1)}
              style={styles.footerButton}
            />
          ) : (
            <Button
              title="Complete"
              onPress={handleSave}
              loading={loading}
              style={styles.footerButton}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  header: {
    padding: theme.spacing[6],
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  headerTitle: {
    ...theme.typography.styles.h2,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
  },
  headerSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[4],
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary[500],
  },
  content: {
    flex: 1,
  },
  stepContainer: {
    padding: theme.spacing[6],
  },
  stepTitle: {
    ...theme.typography.styles.h3,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
  },
  stepSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[6],
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[3],
  },
  optionCard: {
    width: '47%',
    padding: theme.spacing[4],
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.border.light,
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  optionCardSelected: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  optionIcon: {
    fontSize: 32,
  },
  optionLabel: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  budgetCard: {
    gap: theme.spacing[4],
  },
  locationCard: {
    gap: theme.spacing[4],
  },
  locationInput: {
    flexDirection: 'row',
    gap: theme.spacing[2],
    alignItems: 'flex-end',
  },
  addButton: {
    width: 80,
  },
  locationList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[3],
    backgroundColor: theme.colors.primary[100],
    borderRadius: theme.borderRadius.full,
  },
  locationText: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[700],
  },
  priceRangeContainer: {
    flexDirection: 'row',
    gap: theme.spacing[3],
    marginTop: theme.spacing[4],
  },
  priceRangeButton: {
    flex: 1,
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.border.light,
    alignItems: 'center',
  },
  priceRangeButtonSelected: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  priceRangeText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  priceRangeTextSelected: {
    color: theme.colors.primary[700],
  },
  aiCard: {
    gap: theme.spacing[3],
  },
  aiOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing[4],
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  aiOptionSelected: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  aiOptionContent: {
    flex: 1,
  },
  aiOptionTitle: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
    marginBottom: theme.spacing[1],
  },
  aiOptionDescription: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  footer: {
    padding: theme.spacing[6],
    backgroundColor: theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing[3],
  },
  footerButton: {
    flex: 1,
  },
});

export default OnboardingPreferencesScreen;
