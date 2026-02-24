import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../../components/navigation/Header';
import { Card } from '../../components/ui';
import { EventCard } from '../../components/EventCard';
import { Event } from '../../types';
import { theme } from '../../theme';
import { supabase } from '../../../lib/supabase';

const CalendarDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { selectedDate } = (route.params as { selectedDate: string }) || {};
  
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEventsForDate();
  }, [selectedDate]);

  const loadEventsForDate = async () => {
    if (!supabase || !user) return;

    try {
      setLoading(true);
      const startOfDay = new Date(selectedDate);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(selectedDate);
      endOfDay.setHours(23, 59, 59, 999);

      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', user.id)
        .gte('event_date', startOfDay.toISOString())
        .lte('event_date', endOfDay.toISOString())
        .order('event_date', { ascending: true });

      if (error) throw error;

      setEvents(data || []);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEventsForDate();
    setRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getEventIcon = (occasionType: string) => {
    const icons: { [key: string]: string } = {
      birthday: '🎂',
      wedding: '💒',
      anniversary: '💝',
      corporate: '💼',
      graduation: '🎓',
      baby_shower: '👶',
    };
    return icons[occasionType] || '🎉';
  };

  const isSpecialDay = events.length > 0;

  return (
    <View style={styles.container}>
      <Header
        title={formatDate(selectedDate)}
        subtitle={`${events.length} event${events.length !== 1 ? 's' : ''}`}
        showBack
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Special Day Banner */}
        {isSpecialDay && (
          <Card style={styles.specialDayBanner}>
            <View style={styles.bannerContent}>
              <Text style={styles.bannerIcon}>✨</Text>
              <View style={styles.bannerText}>
                <Text style={styles.bannerTitle}>Special Day!</Text>
                <Text style={styles.bannerSubtitle}>
                  You have {events.length} event{events.length !== 1 ? 's' : ''} planned for this day
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Events List */}
        <View style={styles.section}>
          {events.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons 
                name="calendar-outline" 
                size={64} 
                color={theme.colors.gray[400]} 
              />
              <Text style={styles.emptyTitle}>No Events</Text>
              <Text style={styles.emptySubtitle}>
                You don't have any events scheduled for this date
              </Text>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => {
                (navigation as any).navigate('CreateEvent', {
                  suggestedDate: selectedDate,
                });
              }}
              >
                <Text style={styles.createButtonText}>Create Event</Text>
              </TouchableOpacity>
            </Card>
          ) : (
            events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onPress={() => {
                  (navigation as any).navigate('EventDetail', {
                    eventId: event.id,
                  });
                }}
                onEdit={() => {
                  (navigation as any).navigate('CreateEvent', {
                    editEvent: event,
                  });
                }}
                onDelete={async () => {
                  // Implement delete functionality
                  await loadEventsForDate();
                }}
              />
            ))
          )}
        </View>

        {/* Day Summary */}
        {isSpecialDay && (
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Day Summary</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Ionicons 
                  name="calendar" 
                  size={24} 
                  color={theme.colors.primary[500]} 
                />
                <Text style={styles.summaryLabel}>Events</Text>
                <Text style={styles.summaryValue}>{events.length}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Ionicons 
                  name="cash" 
                  size={24} 
                  color={theme.colors.success[500]} 
                />
                <Text style={styles.summaryLabel}>Budget</Text>
                <Text style={styles.summaryValue}>
                  ${events.reduce((sum, e) => sum + (e.budget_total || 0), 0).toFixed(0)}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Ionicons 
                  name="location" 
                  size={24} 
                  color={theme.colors.warning[500]} 
                />
                <Text style={styles.summaryLabel}>Locations</Text>
                <Text style={styles.summaryValue}>
                  {new Set(events.map(e => e.location)).size}
                </Text>
              </View>
            </View>
          </Card>
        )}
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
  specialDayBanner: {
    margin: theme.spacing[4],
    padding: theme.spacing[4],
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[200],
    borderWidth: 1,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
  },
  bannerIcon: {
    fontSize: 40,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.primary[700],
    marginBottom: theme.spacing[1],
  },
  bannerSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[600],
  },
  section: {
    padding: theme.spacing[4],
  },
  emptyCard: {
    padding: theme.spacing[8],
    alignItems: 'center',
  },
  emptyTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[4],
    marginBottom: theme.spacing[2],
  },
  emptySubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing[6],
  },
  createButton: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing[6],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
  },
  createButtonText: {
    ...theme.typography.styles.body1,
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  summaryCard: {
    margin: theme.spacing[4],
    padding: theme.spacing[4],
  },
  summaryTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  summaryLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  summaryValue: {
    ...theme.typography.styles.h3,
    color: theme.colors.text.primary,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: theme.colors.border.light,
  },
});

export default CalendarDetailScreen;
