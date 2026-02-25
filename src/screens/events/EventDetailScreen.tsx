import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  FlatList,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { EventPlanningService, EventPlanningRecommendation } from '../../services/eventPlanningIntelligence';

interface EventPlan extends EventPlanningRecommendation {
  // Extended interface to match the component's needs
}

const EventDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { eventId, eventType, guestCount, budget, date, location } = route.params as any;

  const [activeTab, setActiveTab] = useState('overview');
  const [eventPlan, setEventPlan] = useState<EventPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadEventPlan();
  }, [eventId]);

  const loadEventPlan = async () => {
    try {
      setLoading(true);
      const plan = await EventPlanningService.generateEventPlan(eventType, {
        guestCount,
        budget: parseFloat(budget),
        date,
        location,
      });
      setEventPlan(plan as EventPlan);
    } catch (error) {
      console.error('Error loading event plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskCompletion = (taskId: string) => {
    setCompletedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  const handleNavigate = (screen: string, params?: any) => {
    (navigation as any).navigate(screen, params);
  };

  const renderOverview = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Event Details</Text>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={18} color={theme.colors.primary[500]} />
          <Text style={styles.detailText}>{eventType}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="people-outline" size={18} color={theme.colors.primary[500]} />
          <Text style={styles.detailText}>{guestCount} Guests</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={18} color={theme.colors.primary[500]} />
          <Text style={styles.detailText}>{location}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={18} color={theme.colors.primary[500]} />
          <Text style={styles.detailText}>₹{budget}</Text>
        </View>
      </View>

      {eventPlan && (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>AI-Generated Plan</Text>
            <Text style={styles.description}>{eventPlan.tips[0] || 'Let AI generate a complete event plan for you'}</Text>
            <TouchableOpacity
              style={styles.aiButton}
              onPress={() => setActiveTab('plan')}
            >
              <Ionicons name="sparkles" size={18} color={theme.colors.white} />
              <Text style={styles.aiButtonText}>View Full AI Plan</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionBtn}
              onPress={() => handleNavigate('BudgetPlanning', { eventId })}
            >
              <Ionicons name="calculator" size={24} color={theme.colors.primary[500]} />
              <Text style={styles.quickActionLabel}>Budget</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionBtn}
              onPress={() => handleNavigate('PersonalizedGift', { eventId })}
            >
              <Ionicons name="gift" size={24} color={theme.colors.primary[500]} />
              <Text style={styles.quickActionLabel}>Gifts</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionBtn}
              onPress={() => handleNavigate('Chat')}
            >
              <Ionicons name="chatbubble" size={24} color={theme.colors.primary[500]} />
              <Text style={styles.quickActionLabel}>Chat</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );

  const renderPlan = () => (
    <ScrollView style={styles.tabContent}>
      {eventPlan && (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Theme Suggestions</Text>
            {eventPlan.suggestions.themes.map((themeItem, idx) => (
              <View key={idx} style={styles.themeCard}>
                <Text style={styles.themeName}>{themeItem.theme}</Text>
                <Text style={styles.themeScore}>{themeItem.suitability}% Suitable</Text>
                <Text style={styles.themeScore}>{themeItem.description}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Decoration Ideas</Text>
            {eventPlan.suggestions.decorations.map((dec, decIdx) => (
              <View key={decIdx} style={styles.decorationCard}>
                <View style={styles.decorationInfo}>
                  <Text style={styles.decorationName}>{dec.style}</Text>
                  <Text style={styles.decorationDesc}>{dec.description}</Text>
                  <Text style={styles.decorationCategory}>Difficulty: {dec.difficulty}</Text>
                </View>
                <Text style={styles.decorationCost}>{dec.estimatedCost}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Return Gift Ideas</Text>
            {eventPlan.suggestions.returnGifts.map((gift, idx) => (
              <View key={idx} style={styles.giftCard}>
                <View style={styles.giftInfo}>
                  <Text style={styles.giftName}>{gift.name}</Text>
                  <Text style={styles.giftDesc}>{gift.description}</Text>
                </View>
                <View style={styles.giftCost}>
                  <Text style={styles.costPerUnit}>₹{gift.estimatedCostPerUnit}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Expert Tips</Text>
            {eventPlan.tips.map((tip, idx) => (
              <View key={idx} style={styles.tipCard}>
                <Ionicons name="bulb" size={20} color={theme.colors.warning[500]} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );

  const renderChecklist = () => {
    const completionPercentage = eventPlan
      ? Math.round((completedTasks.size / eventPlan.checklist.length) * 100)
      : 0;

    return (
      <ScrollView style={styles.tabContent}>
        {eventPlan && (
          <>
            <View style={styles.progressSection}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${completionPercentage}%` },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {completedTasks.size}/{eventPlan.checklist.length} completed ({completionPercentage}%)
              </Text>
            </View>

            {eventPlan.checklist.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.checklistItem}
                onPress={() => toggleTaskCompletion(item.id)}
              >
                <View
                  style={[
                    styles.checkbox,
                    completedTasks.has(item.id) && styles.checkboxChecked,
                  ]}
                >
                  {completedTasks.has(item.id) && (
                    <Ionicons name="checkmark" size={16} color={theme.colors.white} />
                  )}
                </View>
                <View style={styles.taskInfo}>
                  <Text
                    style={[
                      styles.taskText,
                      completedTasks.has(item.id) && styles.taskTextCompleted,
                    ]}
                  >
                    {item.task}
                  </Text>
                  <Text style={styles.taskMeta}>
                    {item.category} • {item.deadline}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>
    );
  };

  const renderTimeline = () => (
    <ScrollView style={styles.tabContent}>
      {eventPlan && (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Event Timeline</Text>
            {eventPlan.timeline.map((phase, idx) => (
              <View key={idx} style={styles.timelineItem}>
                <View style={styles.timelineMarker}>
                  <View style={styles.timelineDot} />
                  {idx < eventPlan.timeline.length - 1 && <View style={styles.timelineLine} />}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.phaseName}>{phase.phase}</Text>
                  <Text style={styles.phaseDuration}>{phase.daysBeforeEvent} days before event</Text>
                  {phase.tasks.map((task, tIdx) => (
                    <Text key={tIdx} style={styles.phaseTask}>• {task}</Text>
                  ))}
                </View>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Budget Breakdown</Text>
            {eventPlan.budgetBreakdown.map((item, idx) => (
              <View key={idx} style={styles.budgetRow}>
                <Text style={styles.budgetCategory}>{item.category}</Text>
                <Text style={styles.budgetPercent}>{item.percentage}%</Text>
                <Text style={styles.budgetAmount}>₹{item.estimatedAmount}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>{eventType}</Text>
      </View>

      <View style={styles.tabBar}>
        {[
          { id: 'overview', label: 'Overview', icon: 'information' },
          { id: 'plan', label: 'Plan', icon: 'sparkles' },
          { id: 'checklist', label: 'Checklist', icon: 'checkbox' },
          { id: 'timeline', label: 'Timeline', icon: 'calendar' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tabButton, activeTab === tab.id && styles.tabButtonActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Ionicons
              name={tab.icon as any}
              size={18}
              color={activeTab === tab.id ? theme.colors.primary[500] : theme.colors.text.secondary}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.id && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'plan' && renderPlan()}
      {activeTab === 'checklist' && renderChecklist()}
      {activeTab === 'timeline' && renderTimeline()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[4],
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  backButton: {
    padding: theme.spacing[2],
    marginRight: theme.spacing[3],
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[2],
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[1],
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: theme.colors.primary[500],
  },
  tabLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: theme.colors.primary[500],
    fontWeight: '600',
  },
  tabContent: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  section: {
    padding: theme.spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing[3],
    gap: theme.spacing[2],
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    flex: 1,
  },
  description: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[3],
    lineHeight: 20,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing[2],
  },
  aiButtonText: {
    color: theme.colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: theme.spacing[4],
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  quickActionBtn: {
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  quickActionLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  themeCard: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing[3],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  themeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[2],
  },
  themeName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  themeScore: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.success[500],
  },
  colorRow: {
    flexDirection: 'row',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[2],
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: theme.colors.border.light,
  },
  decorationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[1],
    marginTop: theme.spacing[2],
  },
  decorationItem: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[1],
  },
  decorationCard: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing[2],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  decorationInfo: {
    flex: 1,
    marginRight: theme.spacing[3],
  },
  decorationName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  decorationCategory: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[1],
  },
  decorationDesc: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  decorationCost: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary[500],
  },
  giftCard: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing[2],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  giftInfo: {
    flex: 1,
  },
  giftName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  giftDesc: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  giftCost: {
    alignItems: 'flex-end',
  },
  costPerUnit: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  totalCost: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary[500],
    marginTop: theme.spacing[1],
  },
  tipCard: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing[2],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    flexDirection: 'row',
    gap: theme.spacing[3],
  },
  tipText: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    flex: 1,
    lineHeight: 18,
  },
  progressSection: {
    padding: theme.spacing[4],
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.border.light,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: theme.spacing[2],
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.success[500],
  },
  progressText: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    gap: theme.spacing[3],
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.success[500],
    borderColor: theme.colors.success[500],
  },
  taskInfo: {
    flex: 1,
  },
  taskText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
    color: theme.colors.text.secondary,
  },
  taskMeta: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: theme.spacing[3],
  },
  timelineMarker: {
    alignItems: 'center',
    marginRight: theme.spacing[3],
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.primary[500],
  },
  timelineLine: {
    width: 2,
    height: 80,
    backgroundColor: theme.colors.border.light,
    marginTop: theme.spacing[2],
  },
  timelineContent: {
    flex: 1,
    backgroundColor: theme.colors.white,
    padding: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  phaseName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  phaseDuration: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[1],
  },
  budgetAllocation: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.primary[500],
    marginBottom: theme.spacing[2],
  },
  phaseTask: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[1],
  },
  budgetSummary: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing[4],
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    gap: theme.spacing[3],
  },
  budgetTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  budgetButton: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
  },
  budgetButtonText: {
    color: theme.colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  budgetCategory: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
    flex: 1,
  },
  budgetPercent: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginRight: theme.spacing[2],
  },
  budgetAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary[500],
  },
});

export default EventDetailScreen;