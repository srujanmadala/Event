import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Input, Badge } from '../../components/ui';
import { NotificationService } from '../../services/notificationService';
import { NotificationInfoBanner } from '../../components/NotificationInfoBanner';
import { theme } from '../../theme';

export const AddOccasionScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  
  const { suggestedDate } = (route.params as { suggestedDate?: string }) || {};

  const [personName, setPersonName] = useState('');
  const [relationship, setRelationship] = useState<'family' | 'friend' | 'colleague' | 'other'>('friend');
  const [occasionType, setOccasionType] = useState('birthday');
  const [date, setDate] = useState(suggestedDate || '');
  const [isRecurring, setIsRecurring] = useState(true);
  const [notes, setNotes] = useState('');
  const [notificationDays, setNotificationDays] = useState([30, 7, 1]);
  const [loading, setLoading] = useState(false);

  const occasionTypes = [
    { key: 'birthday', label: 'Birthday', emoji: '🎂' },
    { key: 'anniversary', label: 'Anniversary', emoji: '💕' },
    { key: 'wedding', label: 'Wedding', emoji: '💒' },
    { key: 'graduation', label: 'Graduation', emoji: '🎓' },
    { key: 'promotion', label: 'Promotion', emoji: '🎉' },
    { key: 'baby_shower', label: 'Baby Shower', emoji: '👶' },
    { key: 'retirement', label: 'Retirement', emoji: '🎊' },
    { key: 'housewarming', label: 'Housewarming', emoji: '🏠' },
    { key: 'engagement', label: 'Engagement', emoji: '💍' },
  ];

  const relationships = [
    { key: 'family', label: 'Family', color: theme.colors.error[500] },
    { key: 'friend', label: 'Friend', color: theme.colors.primary[500] },
    { key: 'colleague', label: 'Colleague', color: theme.colors.warning[500] },
    { key: 'other', label: 'Other', color: theme.colors.gray[500] },
  ];

  const notificationOptions = [
    { days: 30, label: '1 month before' },
    { days: 14, label: '2 weeks before' },
    { days: 7, label: '1 week before' },
    { days: 3, label: '3 days before' },
    { days: 1, label: '1 day before' },
    { days: 0, label: 'On the day' },
  ];

  const handleSave = async () => {
    if (!personName.trim()) {
      Alert.alert('Error', 'Please enter the person\'s name');
      return;
    }

    if (!date.trim()) {
      Alert.alert('Error', 'Please enter the date');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'User not found');
      return;
    }

    // Validate date format
    const dateRegex = isRecurring ? /^\d{2}-\d{2}$/ : /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      Alert.alert(
        'Invalid Date Format',
        isRecurring 
          ? 'Please use MM-DD format for recurring occasions (e.g., 03-15)'
          : 'Please use YYYY-MM-DD format for one-time occasions (e.g., 2024-03-15)'
      );
      return;
    }

    setLoading(true);
    try {
      const occasion = await NotificationService.addOccasionReminder({
        user_id: user.id,
        person_name: personName.trim(),
        person_relationship: relationship,
        occasion_type: occasionType,
        date: date.trim(),
        is_recurring: isRecurring,
        notes: notes.trim() || undefined,
        notification_days_before: notificationDays,
      });

      if (occasion) {
        Alert.alert(
          'Success',
          `Added ${personName}'s ${occasionType}! You'll receive reminders ${notificationDays.length} times before the occasion.`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Error', 'Failed to add occasion. Please try again.');
      }
    } catch (error) {
      console.error('Error adding occasion:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const toggleNotificationDay = (days: number) => {
    setNotificationDays(prev => 
      prev.includes(days) 
        ? prev.filter(d => d !== days)
        : [...prev, days].sort((a, b) => b - a)
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title="Add Occasion"
        subtitle="Never forget important dates"
        showBack
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Notification Info Banner */}
        <NotificationInfoBanner />

        {/* Person Information */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>👤 Person Information</Text>
          
          <Input
            label="Person's Name"
            placeholder="Enter name"
            value={personName}
            onChangeText={setPersonName}
            required
          />

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Relationship</Text>
            <View style={styles.relationshipGrid}>
              {relationships.map((rel) => (
                <TouchableOpacity
                  key={rel.key}
                  style={[
                    styles.relationshipButton,
                    relationship === rel.key && styles.relationshipButtonActive,
                    { borderColor: rel.color }
                  ]}
                  onPress={() => setRelationship(rel.key as any)}
                >
                  <Text style={[
                    styles.relationshipText,
                    relationship === rel.key && { color: rel.color }
                  ]}>
                    {rel.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Card>

        {/* Occasion Details */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>🎉 Occasion Details</Text>
          
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Occasion Type</Text>
            <View style={styles.occasionGrid}>
              {occasionTypes.map((occasion) => (
                <TouchableOpacity
                  key={occasion.key}
                  style={[
                    styles.occasionButton,
                    occasionType === occasion.key && styles.occasionButtonActive
                  ]}
                  onPress={() => setOccasionType(occasion.key)}
                >
                  <Text style={styles.occasionEmoji}>{occasion.emoji}</Text>
                  <Text style={[
                    styles.occasionText,
                    occasionType === occasion.key && styles.occasionTextActive
                  ]}>
                    {occasion.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.fieldContainer}>
            <View style={styles.recurringContainer}>
              <View style={styles.recurringInfo}>
                <Text style={styles.fieldLabel}>Recurring Occasion</Text>
                <Text style={styles.fieldHint}>
                  {isRecurring ? 'Repeats every year' : 'One-time occasion'}
                </Text>
              </View>
              <Switch
                value={isRecurring}
                onValueChange={setIsRecurring}
                trackColor={{ false: theme.colors.gray[300], true: theme.colors.primary[200] }}
                thumbColor={isRecurring ? theme.colors.primary[500] : theme.colors.gray[400]}
              />
            </View>
          </View>

          <Input
            label="Date"
            placeholder={isRecurring ? "MM-DD (e.g., 03-15)" : "YYYY-MM-DD (e.g., 2024-03-15)"}
            value={date}
            onChangeText={setDate}
            required
            helperText={
              isRecurring 
                ? "Use MM-DD format for birthdays and anniversaries"
                : "Use YYYY-MM-DD format for specific dates"
            }
          />

          <Input
            label="Notes (Optional)"
            placeholder="Add any special notes..."
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </Card>

        {/* Notification Settings */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Notification Settings</Text>
          <Text style={styles.sectionSubtitle}>
            Choose when you want to be reminded about this occasion
          </Text>

          <View style={styles.notificationGrid}>
            {notificationOptions.map((option) => (
              <TouchableOpacity
                key={option.days}
                style={[
                  styles.notificationOption,
                  notificationDays.includes(option.days) && styles.notificationOptionActive
                ]}
                onPress={() => toggleNotificationDay(option.days)}
              >
                <View style={styles.notificationContent}>
                  <Ionicons
                    name={notificationDays.includes(option.days) ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    color={
                      notificationDays.includes(option.days) 
                        ? theme.colors.primary[500] 
                        : theme.colors.gray[400]
                    }
                  />
                  <Text style={[
                    styles.notificationText,
                    notificationDays.includes(option.days) && styles.notificationTextActive
                  ]}>
                    {option.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {notificationDays.length === 0 && (
            <View style={styles.warningContainer}>
              <Ionicons name="warning" size={16} color={theme.colors.warning[500]} />
              <Text style={styles.warningText}>
                Select at least one notification time
              </Text>
            </View>
          )}
        </Card>

        {/* Preview */}
        {personName && occasionType && date && (
          <Card style={styles.previewCard}>
            <Text style={styles.previewTitle}>📋 Preview</Text>
            <View style={styles.previewContent}>
              <Text style={styles.previewText}>
                <Text style={styles.previewLabel}>Person:</Text> {personName}
              </Text>
              <Text style={styles.previewText}>
                <Text style={styles.previewLabel}>Occasion:</Text> {occasionType}
              </Text>
              <Text style={styles.previewText}>
                <Text style={styles.previewLabel}>Date:</Text> {date} {isRecurring && '(yearly)'}
              </Text>
              <Text style={styles.previewText}>
                <Text style={styles.previewLabel}>Relationship:</Text> {relationship}
              </Text>
              <Text style={styles.previewText}>
                <Text style={styles.previewLabel}>Reminders:</Text> {notificationDays.length} notifications
              </Text>
            </View>
          </Card>
        )}

        <Button
          title="Add Occasion"
          onPress={handleSave}
          loading={loading}
          disabled={!personName || !date || notificationDays.length === 0}
          style={styles.saveButton}
        />

        <View style={styles.bottomSpacing} />
      </ScrollView>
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
    padding: theme.spacing[4],
  },
  
  section: {
    marginBottom: theme.spacing[4],
  },
  
  sectionTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
  },
  
  sectionSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[4],
  },
  
  fieldContainer: {
    marginBottom: theme.spacing[4],
  },
  
  fieldLabel: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
    marginBottom: theme.spacing[2],
  },
  
  fieldHint: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  
  relationshipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  
  relationshipButton: {
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    backgroundColor: theme.colors.white,
  },
  
  relationshipButtonActive: {
    backgroundColor: theme.colors.primary[50],
  },
  
  relationshipText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  occasionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  
  occasionButton: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    backgroundColor: theme.colors.white,
    minWidth: 80,
  },
  
  occasionButtonActive: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[200],
  },
  
  occasionEmoji: {
    fontSize: 24,
    marginBottom: theme.spacing[1],
  },
  
  occasionText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  
  occasionTextActive: {
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  recurringContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  recurringInfo: {
    flex: 1,
  },
  
  notificationGrid: {
    gap: theme.spacing[2],
  },
  
  notificationOption: {
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    backgroundColor: theme.colors.white,
  },
  
  notificationOptionActive: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[200],
  },
  
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing[3],
    gap: theme.spacing[3],
  },
  
  notificationText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  
  notificationTextActive: {
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    marginTop: theme.spacing[2],
    padding: theme.spacing[3],
    backgroundColor: theme.colors.warning[50],
    borderRadius: theme.borderRadius.md,
  },
  
  warningText: {
    ...theme.typography.styles.caption,
    color: theme.colors.warning[700],
  },
  
  previewCard: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[200],
    borderWidth: 1,
    marginBottom: theme.spacing[4],
  },
  
  previewTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.primary[700],
    marginBottom: theme.spacing[3],
  },
  
  previewContent: {
    gap: theme.spacing[2],
  },
  
  previewText: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[600],
  },
  
  previewLabel: {
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  saveButton: {
    marginTop: theme.spacing[4],
  },
  
  bottomSpacing: {
    height: theme.spacing[8],
  },
});