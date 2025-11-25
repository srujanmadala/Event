import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { useChatContext } from '../../contexts/ChatContext';
import { Card } from '../../components/ui';
import { theme } from '../../theme';
import { supabase } from '../../../lib/supabase';

interface Event {
  id: string;
  title: string;
  event_date: string;
  occasion_type: string;
  location: string;
  status: string;
}

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { openChat } = useChatContext();
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadUpcomingEvents();
  }, []);

  const loadUpcomingEvents = async () => {
    if (!supabase || !user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', user.id)
        .gte('event_date', new Date().toISOString())
        .order('event_date', { ascending: true })
        .limit(3);

      if (error) throw error;
      setUpcomingEvents(data || []);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUpcomingEvents();
    setRefreshing(false);
  };

  const getCountdown = (eventDate: string) => {
    const now = new Date();
    const event = new Date(eventDate);
    const diff = event.getTime() - now.getTime();
    
    if (diff < 0) return 'Event passed';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days === 0) return `${hours}h remaining`;
    if (days === 1) return 'Tomorrow';
    return `${days} days`;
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

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[theme.colors.primary[500], theme.colors.primary[600]]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.welcomeText}>Welcome back!</Text>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Plan Event Button */}
        <TouchableOpacity 
          style={styles.planEventButton}
          onPress={() => navigation.navigate('CreateEvent' as never)}
        >
          <LinearGradient
            colors={[theme.colors.primary[500], theme.colors.primary[600]]}
            style={styles.planEventGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="add-circle-outline" size={32} color={theme.colors.white} />
            <Text style={styles.planEventText}>Plan New Event</Text>
            <Ionicons name="arrow-forward" size={24} color={theme.colors.white} />
          </LinearGradient>
        </TouchableOpacity>

        {/* Upcoming Events Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Events</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Events' as never)}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {upcomingEvents.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="calendar-outline" size={48} color={theme.colors.gray[400]} />
              <Text style={styles.emptyText}>No upcoming events</Text>
              <Text style={styles.emptySubtext}>Create your first event to get started!</Text>
            </Card>
          ) : (
            upcomingEvents.map((event) => (
              <TouchableOpacity
                key={event.id}
                onPress={() => navigation.navigate('Events' as never)}
              >
                <Card style={styles.eventCard}>
                  <View style={styles.eventHeader}>
                    <View style={styles.eventIconContainer}>
                      <Text style={styles.eventIcon}>{getEventIcon(event.occasion_type)}</Text>
                    </View>
                    <View style={styles.eventInfo}>
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      <View style={styles.eventMeta}>
                        <Ionicons name="location-outline" size={14} color={theme.colors.text.secondary} />
                        <Text style={styles.eventLocation}>{event.location}</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.eventFooter}>
                    <View style={styles.countdownContainer}>
                      <Ionicons name="time-outline" size={16} color={theme.colors.primary[500]} />
                      <Text style={styles.countdownText}>{getCountdown(event.event_date)}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: theme.colors.primary[100] }]}>
                      <Text style={[styles.statusText, { color: theme.colors.primary[700] }]}>
                        {event.status}
                      </Text>
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Quick Access Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
          
          <View style={styles.quickAccessGrid}>
            <TouchableOpacity 
              style={styles.quickAccessCard}
              onPress={() => navigation.navigate('Vendors' as never)}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: theme.colors.primary[100] }]}>
                <Ionicons name="business" size={28} color={theme.colors.primary[600]} />
              </View>
              <Text style={styles.quickAccessTitle}>Vendors</Text>
              <Text style={styles.quickAccessSubtitle}>Find services</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickAccessCard}
              onPress={() => {
                openChat();
                navigation.navigate('Chat' as never);
              }}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: theme.colors.secondary[100] }]}>
                <Ionicons name="chatbubbles" size={28} color={theme.colors.secondary[600]} />
              </View>
              <Text style={styles.quickAccessTitle}>AI Chatbot</Text>
              <Text style={styles.quickAccessSubtitle}>Get help</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickAccessCard}
              onPress={() => {
                openChat();
                navigation.navigate('Chat' as never);
              }}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: theme.colors.success[100] }]}>
                <Ionicons name="gift" size={28} color={theme.colors.success[600]} />
              </View>
              <Text style={styles.quickAccessTitle}>Gift Ideas</Text>
              <Text style={styles.quickAccessSubtitle}>AI suggestions</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickAccessCard}
              onPress={() => navigation.navigate('BudgetPlanning' as never)}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: theme.colors.warning[100] }]}>
                <Ionicons name="wallet" size={28} color={theme.colors.warning[600]} />
              </View>
              <Text style={styles.quickAccessTitle}>Budget</Text>
              <Text style={styles.quickAccessSubtitle}>Track spending</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Reminders Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reminders</Text>
          <Card style={styles.reminderCard}>
            <View style={styles.reminderHeader}>
              <Ionicons name="notifications" size={24} color={theme.colors.warning[500]} />
              <Text style={styles.reminderTitle}>Stay on Track</Text>
            </View>
            <Text style={styles.reminderText}>
              {upcomingEvents.length > 0
                ? `You have ${upcomingEvents.length} upcoming event${upcomingEvents.length > 1 ? 's' : ''}. Don't forget to finalize your plans!`
                : 'No upcoming events. Start planning your next celebration!'}
            </Text>
            <TouchableOpacity 
              style={styles.reminderButton}
              onPress={() => navigation.navigate('Notifications' as never)}
            >
              <Text style={styles.reminderButtonText}>View All Reminders</Text>
              <Ionicons name="arrow-forward" size={16} color={theme.colors.primary[500]} />
            </TouchableOpacity>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: theme.spacing[6],
  },
  headerContent: {
    alignItems: 'center',
  },
  welcomeText: {
    ...theme.typography.styles.body1,
    color: theme.colors.primary[100],
    marginBottom: theme.spacing[2],
  },
  userName: {
    ...theme.typography.styles.h2,
    color: theme.colors.white,
  },
  content: {
    flex: 1,
  },
  planEventButton: {
    margin: theme.spacing[6],
    marginBottom: theme.spacing[4],
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  planEventGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing[5],
  },
  planEventText: {
    ...theme.typography.styles.h3,
    color: theme.colors.white,
    flex: 1,
    marginLeft: theme.spacing[3],
  },
  section: {
    marginBottom: theme.spacing[6],
    paddingHorizontal: theme.spacing[6],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  sectionTitle: {
    ...theme.typography.styles.h3,
    color: theme.colors.text.primary,
  },
  seeAllText: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeight.medium,
  },
  emptyCard: {
    alignItems: 'center',
    padding: theme.spacing[8],
  },
  emptyText: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[4],
  },
  emptySubtext: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[2],
    textAlign: 'center',
  },
  eventCard: {
    marginBottom: theme.spacing[3],
    padding: theme.spacing[4],
  },
  eventHeader: {
    flexDirection: 'row',
    marginBottom: theme.spacing[3],
  },
  eventIconContainer: {
    width: 50,
    height: 50,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing[3],
  },
  eventIcon: {
    fontSize: 24,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  eventMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  eventLocation: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  countdownText: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
  statusBadge: {
    paddingVertical: theme.spacing[1],
    paddingHorizontal: theme.spacing[3],
    borderRadius: theme.borderRadius.full,
  },
  statusText: {
    ...theme.typography.styles.caption,
    fontWeight: theme.typography.fontWeight.medium,
    textTransform: 'capitalize',
  },
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[3],
  },
  quickAccessCard: {
    width: '47%',
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[4],
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickAccessIcon: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing[3],
  },
  quickAccessTitle: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
    marginBottom: theme.spacing[1],
  },
  quickAccessSubtitle: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  reminderCard: {
    padding: theme.spacing[4],
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[3],
  },
  reminderTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
  },
  reminderText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[4],
    lineHeight: 20,
  },
  reminderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing[2],
    paddingVertical: theme.spacing[2],
  },
  reminderButtonText: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeight.medium,
  },
});

export default DashboardScreen;