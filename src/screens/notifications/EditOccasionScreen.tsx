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
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Input, Badge } from '../../components/ui';
import { NotificationService, OccasionReminder } from '../../services/notificationService';
import { NotificationInfoBanner } from '../../components/NotificationInfoBanner';
import { theme } from '../../theme';

export const EditOccasionScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useAuth();
  
  const { occasion } = (route.params as { occasion: OccasionReminder }) || {};

  const [personName, setPersonName] = useState(occasion?.person_name || '');
  const [relationship, setRelationship] = useState<'family' | 'friend' | 'colleague' | 'other'>(
    occasion?.person_relationship as any || 'friend'
  );
  const [occasionType, setOccasionType] = useState(occasion?.occasion_type || 'birthday');
  const [date, setDate] = useState(occasion?.date || '');
  const [isRecurring, setIsRecurring] = useState(occasion?.is_recurring ?? true);
  const [notes, setNotes] = useState(occasion?.notes || '');
  const [notificationDays, setNotificationDays] = useState<number[]>(
    occasion?.notification_days_before || [30, 7, 1]
  );
  const [loading, setLoading] = useState(false);

  // Relationships with colors
  const relationships = [
    { key: 'family', label: 'Family', color: theme.colors.primary[500] },
    { key: 'friend', label: 'Friend', color: theme.colors.success[500] },
    { key: 'colleague', label: 'Colleague', color: theme.colors.warning[500] },
    { key: 'other', label: 'Other', color: theme.colors.gray[500] },
  ];

  // Occasion types with emojis
  const occasionTypes = [
    { key: 'birthday', label: 'Birthday', emoji: '🎂' },
    { key: 'anniversary', label: 'Anniversary', emoji: '💕' },
    { key: 'graduation', label: 'Graduation', emoji: '🎓' },
    { key: 'promotion', label: 'Promotion', emoji: '🎉' },
    { key: 'wedding', label: 'Wedding', emoji: '💒' },
    { key: 'baby_shower', label: 'Baby Shower', emoji: '👶' },
    { key: 'other', label: 'Other', emoji: '🎊' },
  ];

  const handleUpdate = async () => {
    if (!user) return;

    if (!personName.trim()) {
      Alert.alert('Error', "Please enter the person's name");
      return;
    }

    if (!date.trim()) {
      Alert.alert('Error', 'Please enter a date');
      return;
    }

    try {
      setLoading(true);

      const updated = await NotificationService.updateOccasionReminder(occasion.id, {
        person_name: personName,
        person_relationship: relationship,
        occasion_type: occasionType,
        date: date,
        is_recurring: isRecurring,
        notes: notes || undefined,
        notification_days_before: notificationDays,
      });

      if (updated) {
        Alert.alert(
          'Success',
          `Updated ${personName}'s ${occasionType}!`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Error', 'Failed to update occasion. Please try again.');
      }
    } catch (error) {
      console.error('Error updating occasion:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Occasion',
      `Are you sure you want to delete ${personName}'s ${occasionType}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const deleted = await NotificationService.deleteOccasionReminder(occasion.id);
              
              if (deleted) {
                Alert.alert('Deleted', 'Occasion has been deleted', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              } else {
                Alert.alert('Error', 'Failed to delete occasion');
              }
            } catch (error) {
              console.error('Error deleting occasion:', error);
              Alert.alert('Error', 'An unexpected error occurred');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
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
        title="Edit Occasion"
        subtitle="Update occasion details"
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

          <Input
            label={isRecurring ? "Date (MM-DD)" : "Full Date (YYYY-MM-DD)"}
            placeholder={isRecurring ? "01-15" : "2024-01-15"}
            value={date}
            onChangeText={setDate}
            required
          />

          <View style={styles.switchContainer}>
            <View style={styles.switchInfo}>
              <Text style={styles.switchLabel}>Recurring Occasion</Text>
              <Text style={styles.switchSubtext}>Repeats every year</Text>
            </View>
            <Switch
              value={isRecurring}
              onValueChange={setIsRecurring}
              trackColor={{ false: theme.colors.gray[300], true: theme.colors.primary[200] }}
              thumbColor={isRecurring ? theme.colors.primary[500] : theme.colors.gray[400]}
            />
          </View>

          <Input
            label="Notes (Optional)"
            placeholder="Add any notes"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </Card>

        {/* Notification Settings */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Reminder Settings</Text>
          <Text style={styles.fieldLabel}>Remind me before:</Text>
          
          <View style={styles.notificationDaysGrid}>
            {[30, 14, 7, 3, 1].map((days) => (
              <TouchableOpacity
                key={days}
                style={[
                  styles.dayButton,
                  notificationDays.includes(days) && styles.dayButtonActive
                ]}
                onPress={() => toggleNotificationDay(days)}
              >
                <Text style={[
                  styles.dayButtonText,
                  notificationDays.includes(days) && styles.dayButtonTextActive
                ]}>
                  {days === 1 ? '1 day' : `${days} days`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <Text style={styles.hintText}>
            {notificationDays.length === 0 
              ? 'Select at least one reminder time' 
              : `You'll get ${notificationDays.length} reminder${notificationDays.length > 1 ? 's' : ''} before this occasion`}
          </Text>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            title="Update Occasion"
            onPress={handleUpdate}
            loading={loading}
            style={styles.updateButton}
          />
          
          <Button
            title="Delete Occasion"
            onPress={handleDelete}
            variant="outline"
            style={styles.deleteButton}
          />
        </View>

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
  },
  section: {
    marginHorizontal: theme.spacing[4],
    marginBottom: theme.spacing[4],
  },
  sectionTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
  },
  fieldContainer: {
    marginTop: theme.spacing[4],
  },
  fieldLabel: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
    marginBottom: theme.spacing[2],
  },
  relationshipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  relationshipButton: {
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    borderRadius: theme.borderRadius.full,
    borderWidth: 2,
    borderColor: theme.colors.gray[300],
  },
  relationshipButtonActive: {
    backgroundColor: theme.colors.primary[50],
  },
  relationshipText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  occasionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  occasionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[3],
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    backgroundColor: theme.colors.white,
    gap: theme.spacing[2],
  },
  occasionButtonActive: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  occasionEmoji: {
    fontSize: 20,
  },
  occasionText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  occasionTextActive: {
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing[3],
    marginTop: theme.spacing[4],
  },
  switchInfo: {
    flex: 1,
  },
  switchLabel: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  switchSubtext: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  notificationDaysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
    marginTop: theme.spacing[2],
  },
  dayButton: {
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    backgroundColor: theme.colors.white,
  },
  dayButtonActive: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
  dayButtonText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  dayButtonTextActive: {
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.medium,
  },
  hintText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[3],
  },
  actionButtons: {
    marginHorizontal: theme.spacing[4],
    gap: theme.spacing[3],
  },
  updateButton: {
    marginBottom: 0,
  },
  deleteButton: {
    borderColor: theme.colors.error[500],
  },
  bottomSpacing: {
    height: theme.spacing[8],
  },
});

export default EditOccasionScreen;
