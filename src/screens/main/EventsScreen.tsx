import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState, AppDispatch } from '../../store';
import { fetchEvents } from '../../store/slices/eventsSlice';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Badge } from '../../components/ui';
import { EventCard } from '../../components/EventCard';
import { theme } from '../../theme';

type FilterType = 'all' | 'upcoming' | 'past' | 'planning' | 'confirmed';

const EventsScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useAuth();
  const { events, loading } = useSelector((state: RootState) => state.events);
  
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useEffect(() => {
    if (user) {
      dispatch(fetchEvents(user.id));
    }
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (user) {
      await dispatch(fetchEvents(user.id));
    }
    setRefreshing(false);
  };

  const getFilteredEvents = () => {
    const now = new Date();
    
    switch (activeFilter) {
      case 'upcoming':
        return events.filter(event => new Date(event.event_date) > now);
      case 'past':
        return events.filter(event => new Date(event.event_date) < now);
      case 'planning':
        return events.filter(event => event.status === 'planning');
      case 'confirmed':
        return events.filter(event => event.status === 'confirmed');
      default:
        return events;
    }
  };

  const filteredEvents = getFilteredEvents();

  const filters: { key: FilterType; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: events.length },
    { key: 'upcoming', label: 'Upcoming', count: events.filter(e => new Date(e.event_date) > new Date()).length },
    { key: 'past', label: 'Past', count: events.filter(e => new Date(e.event_date) < new Date()).length },
    { key: 'planning', label: 'Planning', count: events.filter(e => e.status === 'planning').length },
    { key: 'confirmed', label: 'Confirmed', count: events.filter(e => e.status === 'confirmed').length },
  ];

  const renderFilterButton = (filter: { key: FilterType; label: string; count: number }) => (
    <TouchableOpacity
      key={filter.key}
      style={[
        styles.filterButton,
        activeFilter === filter.key && styles.filterButtonActive,
      ]}
      onPress={() => setActiveFilter(filter.key)}
    >
      <Text
        style={[
          styles.filterButtonText,
          activeFilter === filter.key && styles.filterButtonTextActive,
        ]}
      >
        {filter.label}
      </Text>
      {filter.count > 0 && (
        <Badge
          variant={activeFilter === filter.key ? 'primary' : 'default'}
          size="sm"
        >
          {filter.count}
        </Badge>
      )}
    </TouchableOpacity>
  );

  const renderEventItem = ({ item }: { item: any }) => (
    <EventCard
      event={item}
      onPress={() => {}}
      onEdit={() => {}}
      onDelete={() => {}}
    />
  );

  const renderEmptyState = () => (
    <Card style={styles.emptyStateCard}>
      <View style={styles.emptyState}>
        <Ionicons 
          name="calendar-outline" 
          size={64} 
          color={theme.colors.gray[400]} 
        />
        <Text style={styles.emptyStateTitle}>
          {activeFilter === 'all' ? 'No events yet' : `No ${activeFilter} events`}
        </Text>
        <Text style={styles.emptyStateSubtitle}>
          {activeFilter === 'all' 
            ? 'Create your first event to get started with planning'
            : `You don't have any ${activeFilter} events at the moment`
          }
        </Text>
        {activeFilter === 'all' && (
          <Button
            title="Create Your First Event"
            onPress={() => (navigation as any).navigate('CreateEvent')}
            style={styles.createButton}
          />
        )}
      </View>
    </Card>
  );

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{events.length}</Text>
          <Text style={styles.statLabel}>Total Events</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>
            {events.filter(e => new Date(e.event_date) > new Date()).length}
          </Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>
            {events.filter(e => e.status === 'planning').length}
          </Text>
          <Text style={styles.statLabel}>In Planning</Text>
        </Card>
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.filtersTitle}>Filter Events</Text>
        <View style={styles.filtersRow}>
          {filters.map(renderFilterButton)}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header
        title="My Events"
        subtitle={`${filteredEvents.length} ${activeFilter === 'all' ? 'total' : activeFilter} events`}
        rightAction={
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => (navigation as any).navigate('CreateEvent')}
          >
            <Ionicons name="add" size={24} color={theme.colors.primary[500]} />
          </TouchableOpacity>
        }
      />

      <FlatList
        data={filteredEvents}
        renderItem={renderEventItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab} 
        activeOpacity={0.8}
        onPress={() => (navigation as any).navigate('CreateEvent')}
      >
        <Ionicons name="add" size={24} color={theme.colors.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  
  headerContent: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[4],
  },
  
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing[3],
    marginBottom: theme.spacing[6],
  },
  
  statCard: {
    flex: 1,
    padding: theme.spacing[4],
    alignItems: 'center',
  },
  
  statNumber: {
    ...theme.typography.styles.h3,
    color: theme.colors.primary[500],
    marginBottom: theme.spacing[1],
  },
  
  statLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  
  filtersContainer: {
    marginBottom: theme.spacing[4],
  },
  
  filtersTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
  },
  
  filtersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
  },
  
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  
  filterButtonActive: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[200],
  },
  
  filterButtonText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  filterButtonTextActive: {
    color: theme.colors.primary[600],
  },
  
  listContent: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[20], // Space for FAB
  },
  
  emptyStateCard: {
    padding: theme.spacing[8],
    marginTop: theme.spacing[8],
  },
  
  emptyState: {
    alignItems: 'center',
  },
  
  emptyStateTitle: {
    ...theme.typography.styles.h5,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[4],
    marginBottom: theme.spacing[2],
    textAlign: 'center',
  },
  
  emptyStateSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing[6],
    lineHeight: 22,
  },
  
  createButton: {
    paddingHorizontal: theme.spacing[8],
  },
  
  addButton: {
    padding: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary[50],
  },
  
  fab: {
    position: 'absolute',
    bottom: theme.spacing[6],
    right: theme.spacing[4],
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
});

export default EventsScreen;