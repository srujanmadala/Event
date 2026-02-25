import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Badge, Avatar } from '../../components/ui';
import { NotificationService, OccasionReminder } from '../../services/notificationService';
import { SmartReminderOptimizer } from '../../services/ml/smartReminderOptimization';
import { NotificationInfoBanner } from '../../components/NotificationInfoBanner';
import { theme } from '../../theme';

export const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  
  const [upcomingOccasions, setUpcomingOccasions] = useState<Array<OccasionReminder & { days_until: number; formatted_date: string }>>([]);
  const [allOccasions, setAllOccasions] = useState<OccasionReminder[]>([]);
  const [stats, setStats] = useState({
    total_occasions: 0,
    upcoming_this_month: 0,
    notifications_sent: 0,
    most_common_occasion: 'birthday',
  });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'all' | 'smart' | 'settings'>('upcoming');
  const [behaviorPattern, setBehaviorPattern] = useState<any>(null);
  const [lastMinuteTips, setLastMinuteTips] = useState<string[]>([]);
  const [mlLoading, setMlLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'smart') {
      loadMLSmartData();
    }
  }, [activeTab]);

  const loadMLSmartData = async () => {
    if (!user) return;
    try {
      setMlLoading(true);
      const pattern = await SmartReminderOptimizer.analyzeUserBehavior(user.id);
      setBehaviorPattern(pattern);
      
      const tips = await SmartReminderOptimizer.getLastMinuteSolutions(
        'task',
        stats.most_common_occasion,
        1000
      );
      setLastMinuteTips(tips);
    } catch (error) {
      console.error('Error loading ML smart data:', error);
    } finally {
      setMlLoading(false);
    }
  };

  const loadData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const [upcoming, all, statistics] = await Promise.all([
        NotificationService.getUpcomingOccasions(user.id),
        NotificationService.getUserOccasionReminders(user.id),
        NotificationService.getNotificationStats(user.id),
      ]);

      setUpcomingOccasions(upcoming);
      setAllOccasions(all);
      setStats(statistics);
    } catch (error) {
      console.error('Error loading notification data:', error);
      Alert.alert('Error', 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    if (activeTab === 'smart') {
      await loadMLSmartData();
    }
    setRefreshing(false);
  };

  const handleAddOccasion = () => {
    navigation.navigate('AddOccasion' as never);
  };

  const handleEditOccasion = (occasion: OccasionReminder) => {
    (navigation as any).navigate('EditOccasion', { occasion });
  };

  const handleDeleteOccasion = (occasion: OccasionReminder) => {
    Alert.alert(
      'Delete Occasion',
      `Are you sure you want to delete ${occasion.person_name}'s ${occasion.occasion_type}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await NotificationService.deleteOccasionReminder(occasion.id);
            if (success) {
              loadData();
            } else {
              Alert.alert('Error', 'Failed to delete occasion');
            }
          },
        },
      ]
    );
  };

  const getOccasionEmoji = (occasionType: string): string => {
    const emojiMap: Record<string, string> = {
      birthday: '🎂',
      anniversary: '💕',
      wedding: '💒',
      graduation: '🎓',
      promotion: '🎉',
      baby_shower: '👶',
      retirement: '🎊',
      housewarming: '🏠',
      engagement: '💍',
      default: '🎉',
    };
    return emojiMap[occasionType] || emojiMap.default;
  };

  const getRelationshipColor = (relationship: string): string => {
    const colorMap: Record<string, string> = {
      family: theme.colors.error[500],
      friend: theme.colors.primary[500],
      colleague: theme.colors.warning[500],
      other: theme.colors.gray[500],
    };
    return colorMap[relationship] || colorMap.other;
  };

  const renderUpcomingOccasions = () => {
    if (upcomingOccasions.length === 0) {
      return (
        <Card style={styles.emptyCard}>
          <Ionicons name="calendar-outline" size={48} color={theme.colors.gray[400]} />
          <Text style={styles.emptyTitle}>No upcoming occasions</Text>
          <Text style={styles.emptySubtitle}>
            Add birthdays, anniversaries, and other special occasions to get reminders
          </Text>
          <Button
            title="Add First Occasion"
            onPress={handleAddOccasion}
            style={styles.addButton}
          />
        </Card>
      );
    }

    return (
      <View>
        {upcomingOccasions.map((occasion) => (
          <TouchableOpacity
            key={occasion.id}
            style={styles.occasionCard}
            onPress={() => handleEditOccasion(occasion)}
            activeOpacity={0.7}
          >
            <View style={styles.occasionHeader}>
              <View style={styles.occasionIcon}>
                <Text style={styles.occasionEmoji}>
                  {getOccasionEmoji(occasion.occasion_type)}
                </Text>
              </View>
              
              <View style={styles.occasionInfo}>
                <Text style={styles.occasionTitle}>
                  {occasion.person_name}'s {occasion.occasion_type}
                </Text>
                <Text style={styles.occasionDate}>{occasion.formatted_date}</Text>
                {occasion.notes && (
                  <Text style={styles.occasionNotes}>{occasion.notes}</Text>
                )}
              </View>

              <View style={styles.occasionMeta}>
                <Badge
                  variant={
                    occasion.days_until === 0 ? 'error' :
                    occasion.days_until <= 7 ? 'warning' :
                    'primary'
                  }
                  size="sm"
                >
                  {occasion.days_until === 0 ? 'Today' :
                   occasion.days_until === 1 ? 'Tomorrow' :
                   `${occasion.days_until} days`}
                </Badge>
                
                <Badge
                  variant="default"
                  size="sm"
                  style={{ 
                    backgroundColor: getRelationshipColor(occasion.person_relationship) + '20',
                    borderColor: getRelationshipColor(occasion.person_relationship),
                  }}
                >
                  {occasion.person_relationship}
                </Badge>
              </View>
            </View>

            <View style={styles.occasionActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => {
                  // Quick action to create event
                  (navigation as any).navigate('CreateEvent', {
                    occasionType: occasion.occasion_type,
                    personName: occasion.person_name,
                    suggestedDate: occasion.date,
                  });
                }}
              >
                <Ionicons name="add-circle-outline" size={16} color={theme.colors.primary[500]} />
                <Text style={styles.actionText}>Plan Event</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleDeleteOccasion(occasion)}
              >
                <Ionicons name="trash-outline" size={16} color={theme.colors.error[500]} />
                <Text style={[styles.actionText, { color: theme.colors.error[500] }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderAllOccasions = () => {
    const groupedOccasions = allOccasions.reduce((groups, occasion) => {
      const key = occasion.occasion_type;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(occasion);
      return groups;
    }, {} as Record<string, OccasionReminder[]>);

    return (
      <View>
        {Object.entries(groupedOccasions).map(([occasionType, occasions]) => (
          <Card key={occasionType} style={styles.groupCard}>
            <View style={styles.groupHeader}>
              <Text style={styles.groupEmoji}>{getOccasionEmoji(occasionType)}</Text>
              <Text style={styles.groupTitle}>
                {occasionType.charAt(0).toUpperCase() + occasionType.slice(1)}s
              </Text>
              <Badge variant="default" size="sm">
                {occasions.length}
              </Badge>
            </View>

            {occasions.map((occasion) => (
              <TouchableOpacity
                key={occasion.id}
                style={styles.groupItem}
                onPress={() => handleEditOccasion(occasion)}
              >
                <Avatar
                  name={occasion.person_name}
                  size="sm"
                  backgroundColor={getRelationshipColor(occasion.person_relationship)}
                />
                <View style={styles.groupItemInfo}>
                  <Text style={styles.groupItemName}>{occasion.person_name}</Text>
                  <Text style={styles.groupItemDate}>
                    {occasion.is_recurring ? `Every ${occasion.date}` : occasion.date}
                  </Text>
                </View>
                <Badge variant="default" size="sm">
                  {occasion.person_relationship}
                </Badge>
              </TouchableOpacity>
            ))}
          </Card>
        ))}
      </View>
    );
  };

  const renderSettings = () => (
    <View>
      {/* Statistics */}
      <Card style={styles.statsCard}>
        <Text style={styles.cardTitle}>📊 Your Occasions</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.total_occasions}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.upcoming_this_month}</Text>
            <Text style={styles.statLabel}>This Month</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.notifications_sent}</Text>
            <Text style={styles.statLabel}>Notifications</Text>
          </View>
        </View>
        <View style={styles.favoriteOccasion}>
          <Text style={styles.favoriteLabel}>Most common occasion:</Text>
          <View style={styles.favoriteValue}>
            <Text style={styles.favoriteEmoji}>
              {getOccasionEmoji(stats.most_common_occasion)}
            </Text>
            <Text style={styles.favoriteText}>
              {stats.most_common_occasion.charAt(0).toUpperCase() + stats.most_common_occasion.slice(1)}
            </Text>
          </View>
        </View>
      </Card>

      {/* Notification Templates */}
      <Card style={styles.templatesCard}>
        <Text style={styles.cardTitle}>🔔 Notification Templates</Text>
        <Text style={styles.cardSubtitle}>
          Customize how you receive reminders for different occasions
        </Text>
        
        {NotificationService.getNotificationTemplates().slice(0, 3).map((template) => (
          <View key={template.id} style={styles.templateItem}>
            <Text style={styles.templateEmoji}>{template.emoji}</Text>
            <View style={styles.templateInfo}>
              <Text style={styles.templateTitle}>
                {template.occasion_type.charAt(0).toUpperCase() + template.occasion_type.slice(1)}
              </Text>
              <Text style={styles.templateBody}>
                {template.body_template.replace('{person_name}', 'John').replace('{time_until}', 'tomorrow')}
              </Text>
            </View>
          </View>
        ))}
        
        <Button
          title="Customize Templates"
          variant="outline"
          onPress={() => {
            Alert.alert('Coming Soon', 'Template customization will be available in a future update.');
          }}
          style={styles.customizeButton}
        />
      </Card>

      {/* Quick Actions */}
      <Card style={styles.actionsCard}>
        <Text style={styles.cardTitle}>⚡ Quick Actions</Text>
        
        <TouchableOpacity style={styles.quickAction}>
          <Ionicons name="download-outline" size={24} color={theme.colors.primary[500]} />
          <View style={styles.quickActionInfo}>
            <Text style={styles.quickActionTitle}>Import from Contacts</Text>
            <Text style={styles.quickActionSubtitle}>Add birthdays from your contacts</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.gray[400]} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickAction}>
          <Ionicons name="calendar-outline" size={24} color={theme.colors.primary[500]} />
          <View style={styles.quickActionInfo}>
            <Text style={styles.quickActionTitle}>Sync with Calendar</Text>
            <Text style={styles.quickActionSubtitle}>Add occasions to your calendar</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.gray[400]} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickAction}>
          <Ionicons name="share-outline" size={24} color={theme.colors.primary[500]} />
          <View style={styles.quickActionInfo}>
            <Text style={styles.quickActionTitle}>Export Occasions</Text>
            <Text style={styles.quickActionSubtitle}>Backup your occasions list</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.gray[400]} />
        </TouchableOpacity>
      </Card>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'upcoming':
        return renderUpcomingOccasions();
      case 'all':
        return renderAllOccasions();
      case 'smart':
        return renderSmart();
      case 'settings':
        return renderSettings();
      default:
        return renderUpcomingOccasions();
    }
  };

  const renderSmart = () => {
    if (mlLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={mlLoading} onRefresh={loadMLSmartData} />}
      >
        {behaviorPattern && (
          <Card style={styles.statsCard}>
            <Text style={styles.cardTitle}>Behavior Pattern</Text>
            
            <View style={styles.patternRow}>
              <Ionicons name="time-outline" size={18} color={theme.colors.primary[500]} />
              <View style={styles.patternInfo}>
                <Text style={styles.patternLabel}>Avg Response Time</Text>
                <Text style={styles.patternValue}>{behaviorPattern.avgResponseTime}h</Text>
              </View>
            </View>

            <View style={styles.patternRow}>
              <Ionicons name="checkmark-circle-outline" size={18} color={theme.colors.success[500]} />
              <View style={styles.patternInfo}>
                <Text style={styles.patternLabel}>Task Completion Rate</Text>
                <Text style={styles.patternValue}>{behaviorPattern.taskCompletionRate}%</Text>
              </View>
            </View>

            <View style={styles.patternRow}>
              <Ionicons name="calendar-outline" size={18} color={theme.colors.primary[500]} />
              <View style={styles.patternInfo}>
                <Text style={styles.patternLabel}>Best Day of Week</Text>
                <Text style={styles.patternValue}>{behaviorPattern.preferredDayOfWeek}</Text>
              </View>
            </View>

            <View style={styles.patternRow}>
              <Ionicons name="alarm-outline" size={18} color={theme.colors.primary[500]} />
              <View style={styles.patternInfo}>
                <Text style={styles.patternLabel}>Best Time to Remind</Text>
                <Text style={styles.patternValue}>{behaviorPattern.preferredTimeOfDay}</Text>
              </View>
            </View>

            <View style={[styles.patternRow, { marginTop: theme.spacing[3] }]}>
              <Ionicons name="flash-outline" size={18} color={theme.colors.warning[500]} />
              <View style={styles.patternInfo}>
                <Text style={styles.patternLabel}>Procrastination Index</Text>
                <View style={styles.mlProgressTrack}>
                  <View
                    style={[
                      styles.mlProgressFill,
                      {
                        width: `${behaviorPattern.procrastinationTendency}%`,
                        backgroundColor: behaviorPattern.procrastinationTendency > 70 ? theme.colors.error[500] : theme.colors.warning[500],
                      },
                    ]}
                  />
                </View>
                <Text style={styles.patternValue}>{behaviorPattern.procrastinationTendency}%</Text>
              </View>
            </View>
          </Card>
        )}

        {lastMinuteTips.length > 0 && (
          <Card style={styles.statsCard}>
            <Text style={styles.cardTitle}>Last-Minute Solutions</Text>
            {lastMinuteTips.map((tip, idx) => (
              <View key={idx} style={styles.tipRow}>
                <Text style={styles.tipIcon}>⚡</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </Card>
        )}

        <Card style={styles.statsCard}>
          <Text style={styles.cardTitle}>Smart Timing Guide</Text>
          <Text style={styles.smartTipText}>
            Based on your behavior patterns, we recommend sending reminders {behaviorPattern?.preferredTimeOfDay || 'in the morning'} on {behaviorPattern?.preferredDayOfWeek || 'Monday'}s for best results.
          </Text>
          <Text style={styles.smartTipText}>
            Your average response time is {behaviorPattern?.avgResponseTime || '2'} hours, so set reminders accordingly.
          </Text>
          <Text style={styles.smartTipText}>
            You have a {behaviorPattern?.procrastinationTendency || '50'}% procrastination index - consider more frequent reminders.
          </Text>
        </Card>
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title="Occasions & Reminders"
        subtitle={`${upcomingOccasions.length} upcoming this month`}
        rightAction={
          <TouchableOpacity style={styles.addHeaderButton} onPress={handleAddOccasion}>
            <Ionicons name="add" size={24} color={theme.colors.primary[500]} />
          </TouchableOpacity>
        }
      />

      {/* Notification Info Banner */}
      <NotificationInfoBanner />

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {[
          { key: 'upcoming', label: 'Upcoming', icon: 'time-outline', count: upcomingOccasions.length },
          { key: 'all', label: 'All Occasions', icon: 'list-outline', count: allOccasions.length },
          { key: 'smart', label: 'Smart', icon: 'sparkles-outline' },
          { key: 'settings', label: 'Settings', icon: 'settings-outline' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={20} 
              color={activeTab === tab.key ? theme.colors.primary[500] : theme.colors.gray[500]} 
            />
            <Text style={[
              styles.tabText,
              activeTab === tab.key && styles.activeTabText
            ]}>
              {tab.label}
            </Text>
            {tab.count !== undefined && tab.count > 0 && (
              <Badge variant="primary" size="sm">
                {tab.count}
              </Badge>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {renderTabContent()}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={handleAddOccasion}>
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
  
  addHeaderButton: {
    padding: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary[50],
  },
  
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[1],
  },
  
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[500],
  },
  
  tabText: {
    ...theme.typography.styles.caption,
    color: theme.colors.gray[500],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  activeTabText: {
    color: theme.colors.primary[500],
  },
  
  content: {
    flex: 1,
    padding: theme.spacing[4],
  },
  
  emptyCard: {
    alignItems: 'center',
    padding: theme.spacing[8],
  },
  
  emptyTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[3],
  },
  
  emptySubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: theme.spacing[1],
    marginBottom: theme.spacing[4],
  },
  
  addButton: {
    paddingHorizontal: theme.spacing[6],
  },
  
  occasionCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[4],
    marginBottom: theme.spacing[3],
    ...theme.shadows.sm,
  },
  
  occasionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[3],
  },
  
  occasionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.gray[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing[3],
  },
  
  occasionEmoji: {
    fontSize: 24,
  },
  
  occasionInfo: {
    flex: 1,
  },
  
  occasionTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
  },
  
  occasionDate: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  occasionNotes: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
    fontStyle: 'italic',
  },
  
  occasionMeta: {
    alignItems: 'flex-end',
    gap: theme.spacing[1],
  },
  
  occasionActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.gray[50],
  },
  
  actionText: {
    ...theme.typography.styles.caption,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  groupCard: {
    marginBottom: theme.spacing[4],
  },
  
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing[3],
    gap: theme.spacing[2],
  },
  
  groupEmoji: {
    fontSize: 24,
  },
  
  groupTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    flex: 1,
  },
  
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[2],
    gap: theme.spacing[3],
  },
  
  groupItemInfo: {
    flex: 1,
  },
  
  groupItemName: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  groupItemDate: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  statsCard: {
    marginBottom: theme.spacing[4],
  },
  
  cardTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
  },
  
  cardSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[4],
  },
  
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing[4],
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statNumber: {
    ...theme.typography.styles.h3,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeight.bold,
  },
  
  statLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  favoriteOccasion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  
  favoriteLabel: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  
  favoriteValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  
  favoriteEmoji: {
    fontSize: 16,
  },
  
  favoriteText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  templatesCard: {
    marginBottom: theme.spacing[4],
  },
  
  templateItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[3],
    gap: theme.spacing[3],
  },
  
  templateEmoji: {
    fontSize: 20,
  },
  
  templateInfo: {
    flex: 1,
  },
  
  templateTitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  templateBody: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  customizeButton: {
    marginTop: theme.spacing[2],
  },
  
  actionsCard: {
    marginBottom: theme.spacing[4],
  },
  
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[3],
  },
  
  quickActionInfo: {
    flex: 1,
  },
  
  quickActionTitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  quickActionSubtitle: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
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
  
  bottomSpacing: {
    height: theme.spacing[20],
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  patternRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    gap: theme.spacing[3],
  },

  patternInfo: {
    flex: 1,
  },

  patternLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[1],
  },

  patternValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },

  mlProgressTrack: {
    height: 8,
    backgroundColor: theme.colors.border.light,
    borderRadius: 4,
    overflow: 'hidden',
    marginVertical: theme.spacing[2],
  },

  mlProgressFill: {
    height: '100%',
  },

  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    gap: theme.spacing[2],
  },

  tipIcon: {
    fontSize: 18,
  },

  tipText: {
    flex: 1,
    fontSize: 13,
    color: theme.colors.text.secondary,
    lineHeight: 18,
  },

  smartTipText: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    lineHeight: 18,
    marginBottom: theme.spacing[2],
  },

  mlRefreshRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[3],
  },

  mlRefreshLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
});
