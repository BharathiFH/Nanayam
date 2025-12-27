/**
 * Stats Screen
 */

import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { Card } from '../components';
import { useTransactions } from '../hooks/useTransactions';
import { useTransactionStats } from '../hooks/useTransactionStats';
import { formatCurrency, formatDate } from '../utils/formatters';
import { COLORS, SPACING, FONT_SIZES } from '../constants';
import type { Transaction } from '../types';

const screenWidth = Dimensions.get('window').width;

type FilterType = 'monthly' | 'yearly' | 'custom';

const StatsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { transactions } = useTransactions();
  const { totalExpense } = useTransactionStats();
  const [activeView, setActiveView] = useState<'charts' | 'summary'>('charts');
  const [filterType, setFilterType] = useState<FilterType>('monthly');

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date = now;

    switch (filterType) {
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case 'custom':
        // For custom, we'll show all transactions for now
        // In a full implementation, you'd add date pickers
        startDate = new Date(0);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    if (!Array.isArray(transactions)) {
      return [];
    }

    return transactions.filter((tx) => {
      try {
        if (!tx || typeof tx !== 'object') {
          return false;
        }

        // Convert transaction date to Date object
        let txDate: Date;
        if (typeof tx.date === 'string') {
          txDate = new Date(tx.date);
        } else if (tx.date instanceof Date) {
          txDate = tx.date;
        } else if (tx.date && typeof tx.date === 'object') {
          const dateObj = tx.date as any;
          if (dateObj.toDate && typeof dateObj.toDate === 'function') {
            txDate = dateObj.toDate();
          } else if (dateObj.seconds && typeof dateObj.seconds === 'number') {
            txDate = new Date(dateObj.seconds * 1000 + (dateObj.nanoseconds || 0) / 1000000);
          } else {
            return false; // Skip invalid dates
          }
        } else {
          return false; // Skip invalid dates
        }
        
        if (!txDate || !(txDate instanceof Date) || isNaN(txDate.getTime())) {
          return false; // Skip invalid dates
        }
        
        return txDate >= startDate && txDate <= endDate;
      } catch (error) {
        console.log('Error filtering transaction by date:', error);
        return false;
      }
    });
  }, [transactions, filterType]);

  const filteredStats = useMemo(() => {
    let income = 0;
    let expense = 0;

    filteredTransactions.forEach((tx) => {
      try {
        const amount = typeof tx?.amount === 'number' && !isNaN(tx.amount) && isFinite(tx.amount)
          ? tx.amount
          : 0;

        if (tx?.type === 'income') {
          income += amount;
        } else if (tx?.type === 'expense') {
          expense += amount;
        }
      } catch (error) {
        console.log('Error processing transaction in filtered stats:', error);
      }
    });

    return { income, expense, balance: income - expense };
  }, [filteredTransactions]);

  // Extended color palette for unique category colors
  const categoryColors = [
    COLORS.primary,
    COLORS.secondary,
    COLORS.income,
    COLORS.expense,
    '#9C27B0', // Purple
    '#FF5722', // Deep Orange
    '#00BCD4', // Cyan
    '#FFC107', // Amber
    '#4CAF50', // Green
    '#2196F3', // Blue
    '#E91E63', // Pink
    '#FF9800', // Orange
    '#009688', // Teal
    '#795548', // Brown
    '#607D8B', // Blue Grey
    '#3F51B5', // Indigo
    '#F44336', // Red
    '#8BC34A', // Light Green
    '#FFEB3B', // Yellow
    '#9E9E9E', // Grey
  ];

  // Category-based data for charts
  const categoryData = useMemo(() => {
    const incomeByCategory: Record<string, number> = {};
    const expenseByCategory: Record<string, number> = {};

    filteredTransactions.forEach((tx) => {
      try {
        const category = tx?.category && typeof tx.category === 'string' && tx.category.trim()
          ? tx.category.trim()
          : 'Uncategorized';
        
        const amount = typeof tx?.amount === 'number' && !isNaN(tx.amount) && isFinite(tx.amount)
          ? tx.amount
          : 0;

        if (tx?.type === 'income') {
          incomeByCategory[category] = (incomeByCategory[category] || 0) + amount;
        } else if (tx?.type === 'expense') {
          expenseByCategory[category] = (expenseByCategory[category] || 0) + amount;
        }
      } catch (error) {
        console.log('Error processing transaction in category data:', error);
      }
    });

    // Get all unique categories
    const allCategories = new Set([
      ...Object.keys(incomeByCategory),
      ...Object.keys(expenseByCategory),
    ]);

    // Prepare data for bar chart (top 8 categories by total amount)
    const categoryTotals = Array.from(allCategories).map((cat) => ({
      category: cat,
      income: incomeByCategory[cat] || 0,
      expense: expenseByCategory[cat] || 0,
      total: (incomeByCategory[cat] || 0) + (expenseByCategory[cat] || 0),
    }));

    categoryTotals.sort((a, b) => b.total - a.total);
    const topCategories = categoryTotals.slice(0, 8);

    // Calculate totals for percentage calculation
    const totalExpenses = Object.values(expenseByCategory).reduce((sum, val) => sum + val, 0);
    const totalIncome = Object.values(incomeByCategory).reduce((sum, val) => sum + val, 0);

    // Prepare pie chart data for expenses with unique colors, percentage, and amount
    const expenseCategories = Object.entries(expenseByCategory)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    
    const expensePieData = expenseCategories.map(([name, value], index) => {
      const percentage = totalExpenses > 0 ? ((value / totalExpenses) * 100).toFixed(0) : '0';
      const formattedAmount = formatCurrency(value);
      const categoryName = name.length > 12 ? name.substring(0, 12) + '...' : name;
      const displayName = `${categoryName} (${formattedAmount})`;
      
      return {
        name: displayName,
        amount: value,
        color: categoryColors[index % categoryColors.length],
        legendFontColor: COLORS.text,
        legendFontSize: 11,
      };
    });

    // Prepare pie chart data for income with unique colors, percentage, and amount
    const incomeCategories = Object.entries(incomeByCategory)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    
    const incomePieData = incomeCategories.map(([name, value], index) => {
      const percentage = totalIncome > 0 ? ((value / totalIncome) * 100).toFixed(0) : '0';
      const formattedAmount = formatCurrency(value);
      const categoryName = name.length > 12 ? name.substring(0, 12) + '...' : name;
      const displayName = `${categoryName} (${formattedAmount})`;
      
      return {
        name: displayName,
        amount: value,
        color: categoryColors[index % categoryColors.length],
        legendFontColor: COLORS.text,
        legendFontSize: 11,
      };
    });

    return {
      incomeByCategory,
      expenseByCategory,
      topCategories,
      expensePieData,
      incomePieData,
    };
  }, [filteredTransactions]);

  const renderChartsView = () => {
    const chartConfig = {
      backgroundColor: COLORS.surface,
      backgroundGradientFrom: COLORS.surface,
      backgroundGradientTo: COLORS.surface,
      decimalPlaces: 0,
      color: (opacity = 1) => `rgba(56, 32, 180, ${opacity})`, // Primary color
      labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`,
      style: {
        borderRadius: 16,
      },
      propsForDots: {
        r: '4',
        strokeWidth: '2',
        stroke: COLORS.primary,
      },
    };

    // Prepare bar chart data - combine income and expense for comparison
    const barChartLabels = categoryData.topCategories.map((cat) =>
      cat.category.length > 8 ? cat.category.substring(0, 8) + '...' : cat.category
    );
    
    // Create separate charts for income and expenses, or combined totals
    const combinedBarData = {
      labels: barChartLabels,
      datasets: [
        {
          data: categoryData.topCategories.map((cat) => cat.income + cat.expense),
        },
      ],
    };

    const incomeBarData = {
      labels: barChartLabels,
      datasets: [
        {
          data: categoryData.topCategories.map((cat) => cat.income),
        },
      ],
    };

    const expenseBarData = {
      labels: barChartLabels,
      datasets: [
        {
          data: categoryData.topCategories.map((cat) => cat.expense),
        },
      ],
    };

    return (
      <View style={styles.chartsContainer}>
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'monthly' && styles.filterButtonActive]}
            onPress={() => {
              try {
                setFilterType('monthly');
              } catch (error) {
                console.log('Error setting filter type:', error);
              }
            }}
          >
            <Text style={[styles.filterText, filterType === 'monthly' && styles.filterTextActive]}>
              Monthly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'yearly' && styles.filterButtonActive]}
            onPress={() => {
              try {
                setFilterType('yearly');
              } catch (error) {
                console.log('Error setting filter type:', error);
              }
            }}
          >
            <Text style={[styles.filterText, filterType === 'yearly' && styles.filterTextActive]}>
              Yearly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'custom' && styles.filterButtonActive]}
            onPress={() => {
              try {
                setFilterType('custom');
              } catch (error) {
                console.log('Error setting filter type:', error);
              }
            }}
          >
            <Text style={[styles.filterText, filterType === 'custom' && styles.filterTextActive]}>
              Custom
            </Text>
          </TouchableOpacity>
        </View>

        {/* Summary Stats */}
        <Card style={styles.summaryStatsCard}>
          <View style={styles.summaryStatsRow}>
            <View style={styles.summaryStatItem}>
              <Text style={styles.summaryStatLabel}>Income</Text>
              <Text style={[styles.summaryStatValue, styles.incomeAmount]}>
                {formatCurrency(filteredStats.income)}
              </Text>
            </View>
            <View style={styles.summaryStatItem}>
              <Text style={styles.summaryStatLabel}>Expense</Text>
              <Text style={[styles.summaryStatValue, styles.expenseAmount]}>
                {formatCurrency(filteredStats.expense)}
              </Text>
            </View>
            <View style={styles.summaryStatItem}>
              <Text style={styles.summaryStatLabel}>Balance</Text>
              <Text
                style={[
                  styles.summaryStatValue,
                  filteredStats.balance >= 0 ? styles.incomeAmount : styles.expenseAmount,
                ]}
              >
                {formatCurrency(filteredStats.balance)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Bar Chart - Total by Category */}
        {categoryData.topCategories.length > 0 && combinedBarData?.labels && combinedBarData?.datasets && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>Total Amount by Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                data={combinedBarData}
                width={Math.max(screenWidth - SPACING.md * 4, categoryData.topCategories.length * 60)}
                height={220}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(56, 32, 180, ${opacity})`, // Primary color
                }}
                verticalLabelRotation={30}
                showValuesOnTopOfBars
                fromZero
                yAxisLabel="₹"
                yAxisSuffix=""
                style={styles.chart}
              />
            </ScrollView>
          </Card>
        )}

        {/* Bar Chart - Income by Category */}
        {categoryData.topCategories.some((cat) => cat.income > 0) && incomeBarData?.labels && incomeBarData?.datasets && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>Income by Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                data={incomeBarData}
                width={Math.max(screenWidth - SPACING.md * 4, categoryData.topCategories.length * 60)}
                height={220}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`, // Income color
                }}
                verticalLabelRotation={30}
                showValuesOnTopOfBars
                fromZero
                yAxisLabel="₹"
                yAxisSuffix=""
                style={styles.chart}
              />
            </ScrollView>
          </Card>
        )}

        {/* Bar Chart - Expense by Category */}
        {categoryData.topCategories.some((cat) => cat.expense > 0) && expenseBarData?.labels && expenseBarData?.datasets && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>Expense by Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                data={expenseBarData}
                width={Math.max(screenWidth - SPACING.md * 4, categoryData.topCategories.length * 60)}
                height={220}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(244, 67, 54, ${opacity})`, // Expense color
                }}
                verticalLabelRotation={30}
                showValuesOnTopOfBars
                fromZero
                yAxisLabel="₹"
                yAxisSuffix=""
                style={styles.chart}
              />
            </ScrollView>
          </Card>
        )}

        {/* Pie Chart - Expenses by Category */}
        {categoryData.expensePieData && categoryData.expensePieData.length > 0 && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>Expenses by Category</Text>
            <PieChart
              data={categoryData.expensePieData}
              width={screenWidth - SPACING.md * 4}
              height={220}
              chartConfig={chartConfig}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="15"
              style={styles.chart}
            />
          </Card>
        )}

        {/* Pie Chart - Income by Category */}
        {categoryData.incomePieData && categoryData.incomePieData.length > 0 && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>Income by Category</Text>
            <PieChart
              data={categoryData.incomePieData}
              width={screenWidth - SPACING.md * 4}
              height={220}
              chartConfig={chartConfig}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="15"
              style={styles.chart}
            />
          </Card>
        )}

        <Card style={styles.transactionsCard}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {filteredTransactions.slice(0, 5).map((tx, index) => {
            try {
              const safeId = tx?.id && typeof tx.id === 'string' ? tx.id : `tx-${index}`;
              const safeCategory = tx?.category && typeof tx.category === 'string' ? tx.category : 'Uncategorized';
              const safeAmount = typeof tx?.amount === 'number' && !isNaN(tx.amount) ? tx.amount : 0;
              const safeType = tx?.type === 'income' || tx?.type === 'expense' ? tx.type : 'expense';

              return (
                <View key={safeId} style={styles.transactionRow}>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionCategory}>{safeCategory}</Text>
                    <Text style={styles.transactionDate}>
                      {tx?.date ? formatDate(tx.date) : 'Invalid Date'}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.transactionAmount,
                      safeType === 'income' ? styles.incomeAmount : styles.expenseAmount,
                    ]}
                  >
                    {safeType === 'income' ? '+' : '-'}
                    {formatCurrency(safeAmount)}
                  </Text>
                </View>
              );
            } catch (error) {
              console.log('Error rendering recent transaction:', error);
              return null;
            }
          })}
          {filteredTransactions.length === 0 && (
            <Text style={styles.emptyText}>No transactions in this period</Text>
          )}
        </Card>
      </View>
    );
  };

  const renderSummaryView = () => {
    return (
      <View style={styles.summaryContainer}>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Total Expenses</Text>
          <Text style={styles.summaryAmount}>{formatCurrency(totalExpense)}</Text>
          <Text style={styles.summarySubtext}>
            Accumulated until {formatDate(new Date())}
          </Text>
        </Card>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.viewSelector}>
        <TouchableOpacity
          style={[styles.viewButton, activeView === 'charts' && styles.viewButtonActive]}
          onPress={() => {
            try {
              setActiveView('charts');
            } catch (error) {
              console.log('Error setting active view:', error);
            }
          }}
        >
          <Text style={[styles.viewButtonText, activeView === 'charts' && styles.viewButtonTextActive]}>
            Charts View
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.viewButton, activeView === 'summary' && styles.viewButtonActive]}
          onPress={() => {
            try {
              setActiveView('summary');
            } catch (error) {
              console.log('Error setting active view:', error);
            }
          }}
        >
          <Text style={[styles.viewButtonText, activeView === 'summary' && styles.viewButtonTextActive]}>
            Summary View
          </Text>
        </TouchableOpacity>
      </View>

      {activeView === 'charts' ? renderChartsView() : renderSummaryView()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
  },
  viewSelector: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  viewButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  viewButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  viewButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    fontWeight: '500',
  },
  viewButtonTextActive: {
    color: '#FFFFFF',
  },
  chartsContainer: {
    gap: SPACING.md,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  filterButton: {
    flex: 1,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  chartCard: {
    marginBottom: SPACING.md,
  },
  chartTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  summaryStatsCard: {
    marginBottom: SPACING.md,
    padding: SPACING.md,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryStatItem: {
    alignItems: 'center',
  },
  summaryStatLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  summaryStatValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
  chart: {
    marginVertical: SPACING.sm,
    borderRadius: 16,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    gap: SPACING.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  transactionsCard: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionCategory: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  transactionDate: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  transactionAmount: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    marginLeft: SPACING.md,
  },
  incomeAmount: {
    color: COLORS.income,
  },
  expenseAmount: {
    color: COLORS.expense,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: SPACING.lg,
  },
  summaryContainer: {
    gap: SPACING.md,
  },
  summaryCard: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  summaryTitle: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  summaryAmount: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.expense,
    marginBottom: SPACING.sm,
  },
  summarySubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
});

export default StatsScreen;

