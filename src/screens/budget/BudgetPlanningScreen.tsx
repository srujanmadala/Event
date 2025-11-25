import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { PieChart } from 'react-native-chart-kit';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Input, Badge } from '../../components/ui';
import { BudgetService, BudgetCategory, BudgetRecommendation, Expense } from '../../services/budgetService';
import { theme } from '../../theme';

interface BudgetPlanningScreenProps {
  eventId: string;
  eventType: string;
  totalBudget?: number;
  guestCount?: number;
}

const BudgetPlanningScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { eventId, eventType, totalBudget: initialBudget, guestCount } = (route.params as BudgetPlanningScreenProps) || {};

  const [totalBudget, setTotalBudget] = useState(initialBudget?.toString() || '');
  const [categories, setCategories] = useState<BudgetCategory[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [recommendation, setRecommendation] = useState<BudgetRecommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'expenses' | 'insights'>('overview');

  useEffect(() => {
    if (totalBudget && eventType && guestCount) {
      generateBudgetPlan();
    }
    loadExpenses();
  }, [totalBudget, eventType, guestCount]);

  const generateBudgetPlan = () => {
    const budget = parseFloat(totalBudget);
    if (!budget || !eventType || !guestCount) return;

    const rec = BudgetService.getBudgetRecommendation(eventType, budget, guestCount);
    setRecommendation(rec);

    const cats = BudgetService.generateBudgetCategories(budget, rec.allocation);
    setCategories(cats);
  };

  const loadExpenses = async () => {
    if (!eventId) return;
    
    setLoading(true);
    try {
      const eventExpenses = await BudgetService.getEventExpenses(eventId);
      setExpenses(eventExpenses);
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = () => {
    // Navigate to add expense screen
    navigation.navigate('AddExpense' as never, { eventId, categories } as never);
  };

  const handleCategoryPress = (category: BudgetCategory) => {
    // Navigate to category detail screen
    navigation.navigate('CategoryDetail' as never, { 
      eventId, 
      category,
      expenses: expenses.filter(e => e.category === category.id)
    } as never);
  };

  const getBudgetSummary = () => {
    if (!totalBudget || !categories.length) return null;
    
    return BudgetService.calculateBudgetSummary(parseFloat(totalBudget), expenses);
  };

  const getBudgetAlerts = () => {
    if (!categories.length || !expenses.length) return [];
    
    return BudgetService.getBudgetAlerts(categories, expenses);
  };

  const renderPieChart = () => {
    if (!categories.length) return null;

    const chartData = categories.map(category => ({
      name: category.name,
      population: category.allocated,
      color: category.color,
      legendFontColor: theme.colors.text.secondary,
      legendFontSize: 12,
    }));

    return (
      <PieChart
        data={chartData}
        width={Dimensions.get('window').width - 40}
        height={220}
        chartConfig={{
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
    );
  };

  const renderOverview = () => {
    const summary = getBudgetSummary();
    const alerts = getBudgetAlerts();

    return (
      <View>
        {/* Budget Summary */}
        {summary && (
          <Card style={styles.summaryCard}>
            <Text style={styles.cardTitle}>Budget Summary</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryAmount}>${summary.totalSpent.toLocaleString()}</Text>
                <Text style={styles.summaryLabel}>Spent</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryAmount, { color: theme.colors.success[500] }]}>
                  ${summary.remaining.toLocaleString()}
                </Text>
                <Text style={styles.summaryLabel}>Remaining</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryAmount}>{summary.percentageUsed.toFixed(1)}%</Text>
                <Text style={styles.summaryLabel}>Used</Text>
              </View>
            </View>
            
            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${Math.min(summary.percentageUsed, 100)}%`,
                      backgroundColor: summary.percentageUsed > 90 
                        ? theme.colors.error[500] 
                        : summary.percentageUsed > 75 
                        ? theme.colors.warning[500] 
                        : theme.colors.success[500]
                    }
                  ]} 
                />
              </View>
            </View>
          </Card>
        )}

        {/* Budget Alerts */}
        {alerts.length > 0 && (
          <Card style={styles.alertsCard}>
            <Text style={styles.cardTitle}>Budget Alerts</Text>
            {alerts.map((alert, index) => (
              <View key={index} style={styles.alertItem}>
                <Ionicons 
                  name={alert.type === 'danger' ? 'warning' : alert.type === 'warning' ? 'alert-circle' : 'information-circle'} 
                  size={20} 
                  color={
                    alert.type === 'danger' ? theme.colors.error[500] :
                    alert.type === 'warning' ? theme.colors.warning[500] :
                    theme.colors.primary[500]
                  } 
                />
                <View style={styles.alertContent}>
                  <Text style={styles.alertCategory}>{alert.category}</Text>
                  <Text style={styles.alertMessage}>{alert.message}</Text>
                </View>
              </View>
            ))}
          </Card>
        )}

        {/* Chart */}
        {categories.length > 0 && (
          <Card style={styles.chartCard}>
            <Text style={styles.cardTitle}>Budget Allocation</Text>
            {renderPieChart()}
          </Card>
        )}
      </View>
    );
  };

  const renderCategories = () => (
    <View>
      {categories.map((category) => {
        const categoryExpenses = expenses.filter(e => e.category === category.id);
        const spent = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
        const remaining = category.allocated - spent;
        const percentageUsed = (spent / category.allocated) * 100;

        return (
          <TouchableOpacity
            key={category.id}
            style={styles.categoryCard}
            onPress={() => handleCategoryPress(category)}
            activeOpacity={0.7}
          >
            <View style={styles.categoryHeader}>
              <View style={styles.categoryIcon}>
                <Ionicons name={category.icon as any} size={24} color={category.color} />
              </View>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{category.name}</Text>
                <Text style={styles.categoryBudget}>
                  ${spent.toLocaleString()} / ${category.allocated.toLocaleString()}
                </Text>
              </View>
              <View style={styles.categoryStatus}>
                <Badge 
                  variant={
                    percentageUsed > 100 ? 'error' :
                    percentageUsed > 80 ? 'warning' :
                    'success'
                  }
                  size="sm"
                >
                  {percentageUsed.toFixed(0)}%
                </Badge>
              </View>
            </View>
            
            <View style={styles.categoryProgress}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${Math.min(percentageUsed, 100)}%`,
                      backgroundColor: category.color
                    }
                  ]} 
                />
              </View>
              <Text style={styles.remainingText}>
                ${remaining.toLocaleString()} remaining
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderExpenses = () => (
    <View>
      <View style={styles.expensesHeader}>
        <Text style={styles.sectionTitle}>Recent Expenses</Text>
        <Button
          title="Add Expense"
          onPress={handleAddExpense}
          size="sm"
          variant="outline"
        />
      </View>
      
      {expenses.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="receipt-outline" size={48} color={theme.colors.gray[400]} />
          <Text style={styles.emptyTitle}>No expenses yet</Text>
          <Text style={styles.emptySubtitle}>Start tracking your event expenses</Text>
          <Button
            title="Add First Expense"
            onPress={handleAddExpense}
            style={styles.addButton}
          />
        </Card>
      ) : (
        expenses.map((expense) => (
          <Card key={expense.id} style={styles.expenseCard}>
            <View style={styles.expenseHeader}>
              <View style={styles.expenseInfo}>
                <Text style={styles.expenseName}>{expense.description}</Text>
                <Text style={styles.expenseCategory}>{expense.category}</Text>
                {expense.vendor_name && (
                  <Text style={styles.expenseVendor}>{expense.vendor_name}</Text>
                )}
              </View>
              <View style={styles.expenseAmount}>
                <Text style={styles.expensePrice}>${expense.amount.toLocaleString()}</Text>
                <Badge 
                  variant={
                    expense.status === 'paid' ? 'success' :
                    expense.status === 'overdue' ? 'error' :
                    'warning'
                  }
                  size="sm"
                >
                  {expense.status}
                </Badge>
              </View>
            </View>
            <Text style={styles.expenseDate}>
              {new Date(expense.date).toLocaleDateString()}
            </Text>
          </Card>
        ))
      )}
    </View>
  );

  const renderInsights = () => (
    <View>
      {recommendation && (
        <>
          {/* Tips */}
          <Card style={styles.insightsCard}>
            <Text style={styles.cardTitle}>💡 Budget Tips</Text>
            {recommendation.tips.map((tip, index) => (
              <View key={index} style={styles.tipItem}>
                <Ionicons name="checkmark-circle" size={16} color={theme.colors.success[500]} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </Card>

          {/* Warnings */}
          {recommendation.warnings.length > 0 && (
            <Card style={styles.insightsCard}>
              <Text style={styles.cardTitle}>⚠️ Important Notes</Text>
              {recommendation.warnings.map((warning, index) => (
                <View key={index} style={styles.warningItem}>
                  <Ionicons name="warning" size={16} color={theme.colors.warning[500]} />
                  <Text style={styles.warningText}>{warning}</Text>
                </View>
              ))}
            </Card>
          )}

          {/* Per Person Cost */}
          <Card style={styles.insightsCard}>
            <Text style={styles.cardTitle}>📊 Cost Analysis</Text>
            <View style={styles.analysisItem}>
              <Text style={styles.analysisLabel}>Cost per person:</Text>
              <Text style={styles.analysisValue}>
                ${(parseFloat(totalBudget) / (guestCount || 1)).toFixed(2)}
              </Text>
            </View>
            <View style={styles.analysisItem}>
              <Text style={styles.analysisLabel}>Event type:</Text>
              <Text style={styles.analysisValue}>{eventType}</Text>
            </View>
            <View style={styles.analysisItem}>
              <Text style={styles.analysisLabel}>Guest count:</Text>
              <Text style={styles.analysisValue}>{guestCount}</Text>
            </View>
          </Card>
        </>
      )}
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'categories':
        return renderCategories();
      case 'expenses':
        return renderExpenses();
      case 'insights':
        return renderInsights();
      default:
        return renderOverview();
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Budget Planning"
        subtitle={eventType ? `${eventType} Event` : 'Event Budget'}
        showBack
        onBackPress={() => navigation.goBack()}
      />

      {/* Budget Input */}
      {!totalBudget && (
        <Card style={styles.inputCard}>
          <Text style={styles.inputTitle}>Set Your Total Budget</Text>
          <Input
            placeholder="Enter total budget"
            value={totalBudget}
            onChangeText={setTotalBudget}
            keyboardType="numeric"
            leftIcon="wallet-outline"
          />
          <Button
            title="Generate Budget Plan"
            onPress={generateBudgetPlan}
            disabled={!totalBudget || !eventType}
            style={styles.generateButton}
          />
        </Card>
      )}

      {/* Tabs */}
      {categories.length > 0 && (
        <View style={styles.tabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: 'overview', label: 'Overview', icon: 'pie-chart-outline' },
              { key: 'categories', label: 'Categories', icon: 'list-outline' },
              { key: 'expenses', label: 'Expenses', icon: 'receipt-outline' },
              { key: 'insights', label: 'Insights', icon: 'bulb-outline' },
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
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderTabContent()}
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
  
  inputCard: {
    margin: theme.spacing[4],
  },
  
  inputTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
    textAlign: 'center',
  },
  
  generateButton: {
    marginTop: theme.spacing[4],
  },
  
  tabsContainer: {
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[2],
  },
  
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[500],
  },
  
  tabText: {
    ...theme.typography.styles.body2,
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
  
  summaryCard: {
    marginBottom: theme.spacing[4],
  },
  
  cardTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
  },
  
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing[4],
  },
  
  summaryItem: {
    alignItems: 'center',
  },
  
  summaryAmount: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.bold,
  },
  
  summaryLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  progressContainer: {
    marginTop: theme.spacing[2],
  },
  
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  
  alertsCard: {
    marginBottom: theme.spacing[4],
  },
  
  alertItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[3],
    gap: theme.spacing[2],
  },
  
  alertContent: {
    flex: 1,
  },
  
  alertCategory: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  alertMessage: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  chartCard: {
    marginBottom: theme.spacing[4],
    alignItems: 'center',
  },
  
  categoryCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[4],
    marginBottom: theme.spacing[3],
    ...theme.shadows.sm,
  },
  
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing[3],
  },
  
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.gray[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing[3],
  },
  
  categoryInfo: {
    flex: 1,
  },
  
  categoryName: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
  },
  
  categoryBudget: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  categoryStatus: {
    alignItems: 'flex-end',
  },
  
  categoryProgress: {
    gap: theme.spacing[2],
  },
  
  remainingText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textAlign: 'right',
  },
  
  expensesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  
  sectionTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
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
    marginTop: theme.spacing[1],
    marginBottom: theme.spacing[4],
  },
  
  addButton: {
    paddingHorizontal: theme.spacing[6],
  },
  
  expenseCard: {
    marginBottom: theme.spacing[3],
  },
  
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[2],
  },
  
  expenseInfo: {
    flex: 1,
  },
  
  expenseName: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  expenseCategory: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textTransform: 'capitalize',
    marginTop: theme.spacing[1],
  },
  
  expenseVendor: {
    ...theme.typography.styles.caption,
    color: theme.colors.primary[500],
    marginTop: theme.spacing[1],
  },
  
  expenseAmount: {
    alignItems: 'flex-end',
    gap: theme.spacing[1],
  },
  
  expensePrice: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
  },
  
  expenseDate: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  
  insightsCard: {
    marginBottom: theme.spacing[4],
  },
  
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[2],
    gap: theme.spacing[2],
  },
  
  tipText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    flex: 1,
  },
  
  warningItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[2],
    gap: theme.spacing[2],
  },
  
  warningText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    flex: 1,
  },
  
  analysisItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[2],
  },
  
  analysisLabel: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  
  analysisValue: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  bottomSpacing: {
    height: theme.spacing[8],
  },
});

export default BudgetPlanningScreen;