import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Badge, Avatar } from './ui';
import { theme } from '../theme';
import { Event } from '../types';

interface EventCardProps {
  event: Event;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onPress,
  onEdit,
  onDelete,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'planning':
        return 'warning';
      case 'confirmed':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getDaysUntil = (dateString: string) => {
    const eventDate = new Date(dateString);
    const today = new Date();
    const diffTime = eventDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Past event';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return `${diffDays} days`;
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {event.title}
            </Text>
            <Badge variant={getStatusColor(event.status)} size="sm">
              {event.status}
            </Badge>
          </View>
          
          <View style={styles.actions}>
            {onEdit && (
              <TouchableOpacity onPress={onEdit} style={styles.actionButton}>
                <Ionicons name="pencil" size={16} color={theme.colors.gray[600]} />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity onPress={onDelete} style={styles.actionButton}>
                <Ionicons name="trash" size={16} color={theme.colors.error[500]} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.dateTimeContainer}>
            <View style={styles.dateTime}>
              <Ionicons name="calendar-outline" size={16} color={theme.colors.primary[500]} />
              <Text style={styles.dateText}>{formatDate(event.event_date)}</Text>
            </View>
            <View style={styles.dateTime}>
              <Ionicons name="time-outline" size={16} color={theme.colors.primary[500]} />
              <Text style={styles.timeText}>{formatTime(event.event_date)}</Text>
            </View>
          </View>

          {event.location && (
            <View style={styles.location}>
              <Ionicons name="location-outline" size={16} color={theme.colors.gray[500]} />
              <Text style={styles.locationText} numberOfLines={1}>
                {event.location}
              </Text>
            </View>
          )}

          {event.description && (
            <Text style={styles.description} numberOfLines={2}>
              {event.description}
            </Text>
          )}
        </View>

        <View style={styles.footer}>
          <View style={styles.countdown}>
            <Text style={styles.countdownText}>{getDaysUntil(event.event_date)}</Text>
          </View>

          {event.budget_total && (
            <View style={styles.budget}>
              <Ionicons name="wallet-outline" size={16} color={theme.colors.success[500]} />
              <Text style={styles.budgetText}>
                ${event.budget_total.toLocaleString()}
              </Text>
            </View>
          )}

          {event.participants && Array.isArray(event.participants) && event.participants.length > 0 && (
            <View style={styles.participants}>
              <Ionicons name="people-outline" size={16} color={theme.colors.gray[500]} />
              <Text style={styles.participantsText}>
                {event.participants.length} guests
              </Text>
            </View>
          )}
        </View>

        {event.surprise_flag && (
          <View style={styles.surpriseIndicator}>
            <Ionicons name="gift" size={16} color={theme.colors.secondary[600]} />
            <Text style={styles.surpriseText}>Surprise Event</Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[4],
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[3],
  },
  
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  
  title: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    flex: 1,
  },
  
  actions: {
    flexDirection: 'row',
    gap: theme.spacing[1],
  },
  
  actionButton: {
    padding: theme.spacing[1],
  },
  
  content: {
    marginBottom: theme.spacing[3],
  },
  
  dateTimeContainer: {
    flexDirection: 'row',
    gap: theme.spacing[4],
    marginBottom: theme.spacing[2],
  },
  
  dateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  
  dateText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  timeText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    marginBottom: theme.spacing[2],
  },
  
  locationText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    flex: 1,
  },
  
  description: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  
  countdown: {
    flex: 1,
  },
  
  countdownText: {
    ...theme.typography.styles.caption,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  budget: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  
  budgetText: {
    ...theme.typography.styles.caption,
    color: theme.colors.success[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  participants: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  
  participantsText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  
  surpriseIndicator: {
    position: 'absolute',
    top: theme.spacing[3],
    right: theme.spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    backgroundColor: theme.colors.secondary[50],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    borderRadius: theme.borderRadius.full,
  },
  
  surpriseText: {
    ...theme.typography.styles.caption,
    color: theme.colors.secondary[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
});