/**
 * Stats Screen
 */

import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, StyleSheet, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BarChart, PieChart } from 'react-native-chart-kit';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Card, Button } from '../components';
import { useTransactions } from '../hooks/useTransactions';
import { useTransactionStats } from '../hooks/useTransactionStats';
import { useFormatCurrency, formatDate } from '../utils/formatters';
import { COLORS, SPACING, STRINGS } from '../constants';
import { globalStyles } from '../styles/globalStyles';
import { useCurrency } from '../context/CurrencyContext';
import type { Transaction } from '../types';

const screenWidth = Dimensions.get('window').width;

type FilterType = 'monthly' | 'yearly' | 'custom';

const StatsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { transactions } = useTransactions();
  const { totalExpense } = useTransactionStats();
  const [activeView, setActiveView] = useState<'charts' | 'summary'>('charts');
  const [filterType, setFilterType] = useState<FilterType>('monthly');
  const formatCurrency = useFormatCurrency();
  const { currencySymbol } = useCurrency();

  // Date selection states
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedYear, setSelectedYear] = useState<Date>(new Date(now.getFullYear(), 0, 1));
  const [customStartDate, setCustomStartDate] = useState<Date>(new Date(now.getFullYear(), now.getMonth(), 1));
  const [customEndDate, setCustomEndDate] = useState<Date>(now);
  
  // Date picker visibility states
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const filteredTransactions = useMemo(() => {
    let startDate: Date;
    let endDate: Date;

    switch (filterType) {
      case 'monthly':
        startDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
        endDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
      case 'yearly':
        startDate = new Date(selectedYear.getFullYear(), 0, 1);
        endDate = new Date(selectedYear.getFullYear(), 11, 31, 23, 59, 59, 999);
        break;
      case 'custom':
        startDate = new Date(customStartDate.getFullYear(), customStartDate.getMonth(), customStartDate.getDate(), 0, 0, 0, 0);
        endDate = new Date(customEndDate.getFullYear(), customEndDate.getMonth(), customEndDate.getDate(), 23, 59, 59, 999);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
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
  }, [transactions, filterType, selectedMonth, selectedYear, customStartDate, customEndDate]);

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

  // Helper functions to format dates for display
  const formatMonthYear = (date: Date): string => {
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const formatYear = (date: Date): string => {
    return date.getFullYear().toString();
  };

  const formatDateDisplay = (date: Date): string => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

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
      <View style={globalStyles.chartsContainer}>
        <View style={globalStyles.filterContainer}>
          <TouchableOpacity
            style={[globalStyles.filterButton, filterType === 'monthly' && globalStyles.filterButtonActive]}
            onPress={() => {
              try {
                setFilterType('monthly');
              } catch (error) {
                console.log('Error setting filter type:', error);
              }
            }}
          >
            <Text style={[globalStyles.filterText, filterType === 'monthly' && globalStyles.filterTextActive]}>
              {STRINGS.MONTHLY}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[globalStyles.filterButton, filterType === 'yearly' && globalStyles.filterButtonActive]}
            onPress={() => {
              try {
                setFilterType('yearly');
              } catch (error) {
                console.log('Error setting filter type:', error);
              }
            }}
          >
            <Text style={[globalStyles.filterText, filterType === 'yearly' && globalStyles.filterTextActive]}>
              {STRINGS.YEARLY}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[globalStyles.filterButton, filterType === 'custom' && globalStyles.filterButtonActive]}
            onPress={() => {
              try {
                setFilterType('custom');
              } catch (error) {
                console.log('Error setting filter type:', error);
              }
            }}
          >
            <Text style={[globalStyles.filterText, filterType === 'custom' && globalStyles.filterTextActive]}>
              {STRINGS.CUSTOM}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Date Selection UI */}
        {filterType === 'monthly' && (
          <View style={{ marginBottom: SPACING.md }}>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: SPACING.md,
                backgroundColor: COLORS.surface,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
              onPress={() => setShowMonthPicker(true)}
            >
              <View>
                <Text style={[globalStyles.textSmall, { color: COLORS.textSecondary, marginBottom: SPACING.xs }]}>
                  Selected Month
                </Text>
                <Text style={[globalStyles.text, { fontWeight: '600' }]}>
                  {formatMonthYear(selectedMonth)}
                </Text>
              </View>
              <Icon name="calendar-today" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            {showMonthPicker && (
              <DateTimePicker
                value={selectedMonth}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, date) => {
                  if (Platform.OS === 'android') {
                    setShowMonthPicker(false);
                  }
                  if (event.type === 'set' && date) {
                    setSelectedMonth(new Date(date.getFullYear(), date.getMonth(), 1));
                  }
                  if (Platform.OS === 'ios' && event.type === 'dismissed') {
                    setShowMonthPicker(false);
                  }
                }}
                maximumDate={now}
              />
            )}
          </View>
        )}

        {filterType === 'yearly' && (
          <View style={{ marginBottom: SPACING.md }}>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: SPACING.md,
                backgroundColor: COLORS.surface,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
              onPress={() => setShowYearPicker(true)}
            >
              <View>
                <Text style={[globalStyles.textSmall, { color: COLORS.textSecondary, marginBottom: SPACING.xs }]}>
                  Selected Year
                </Text>
                <Text style={[globalStyles.text, { fontWeight: '600' }]}>
                  {formatYear(selectedYear)}
                </Text>
              </View>
              <Icon name="calendar-today" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            {showYearPicker && (
              <DateTimePicker
                value={selectedYear}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, date) => {
                  if (Platform.OS === 'android') {
                    setShowYearPicker(false);
                  }
                  if (event.type === 'set' && date) {
                    setSelectedYear(new Date(date.getFullYear(), 0, 1));
                  }
                  if (Platform.OS === 'ios' && event.type === 'dismissed') {
                    setShowYearPicker(false);
                  }
                }}
                maximumDate={now}
              />
            )}
          </View>
        )}

        {filterType === 'custom' && (
          <View style={{ marginBottom: SPACING.md, gap: SPACING.sm }}>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: SPACING.md,
                backgroundColor: COLORS.surface,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
              onPress={() => setShowStartDatePicker(true)}
            >
              <View>
                <Text style={[globalStyles.textSmall, { color: COLORS.textSecondary, marginBottom: SPACING.xs }]}>
                  From Date
                </Text>
                <Text style={[globalStyles.text, { fontWeight: '600' }]}>
                  {formatDateDisplay(customStartDate)}
                </Text>
              </View>
              <Icon name="calendar-today" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            {showStartDatePicker && (
              <DateTimePicker
                value={customStartDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, date) => {
                  if (Platform.OS === 'android') {
                    setShowStartDatePicker(false);
                  }
                  if (event.type === 'set' && date) {
                    setCustomStartDate(date);
                  }
                  if (Platform.OS === 'ios' && event.type === 'dismissed') {
                    setShowStartDatePicker(false);
                  }
                }}
                maximumDate={customEndDate}
              />
            )}
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: SPACING.md,
                backgroundColor: COLORS.surface,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
              onPress={() => setShowEndDatePicker(true)}
            >
              <View>
                <Text style={[globalStyles.textSmall, { color: COLORS.textSecondary, marginBottom: SPACING.xs }]}>
                  To Date
                </Text>
                <Text style={[globalStyles.text, { fontWeight: '600' }]}>
                  {formatDateDisplay(customEndDate)}
                </Text>
              </View>
              <Icon name="calendar-today" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            {showEndDatePicker && (
              <DateTimePicker
                value={customEndDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, date) => {
                  if (Platform.OS === 'android') {
                    setShowEndDatePicker(false);
                  }
                  if (event.type === 'set' && date) {
                    setCustomEndDate(date);
                    // Ensure start date is not after end date
                    if (date < customStartDate) {
                      setCustomStartDate(date);
                    }
                  }
                  if (Platform.OS === 'ios' && event.type === 'dismissed') {
                    setShowEndDatePicker(false);
                  }
                }}
                minimumDate={customStartDate}
                maximumDate={now}
              />
            )}
          </View>
        )}

        {/* Summary Stats */}
        <Card style={globalStyles.summaryStatsCard}>
          <View style={globalStyles.summaryStatsRow}>
            <View style={globalStyles.summaryStatItem}>
              <Text style={globalStyles.summaryStatLabel}>{STRINGS.INCOME}</Text>
              <Text style={[globalStyles.summaryStatValue, globalStyles.incomeAmount]}>
                {formatCurrency(filteredStats.income)}
              </Text>
            </View>
            <View style={globalStyles.summaryStatItem}>
              <Text style={globalStyles.summaryStatLabel}>{STRINGS.EXPENSE}</Text>
              <Text style={[globalStyles.summaryStatValue, globalStyles.expenseAmount]}>
                {formatCurrency(filteredStats.expense)}
              </Text>
            </View>
            <View style={globalStyles.summaryStatItem}>
              <Text style={globalStyles.summaryStatLabel}>{STRINGS.BALANCE}</Text>
              <Text
                style={[
                  globalStyles.summaryStatValue,
                  filteredStats.balance >= 0 ? globalStyles.incomeAmount : globalStyles.expenseAmount,
                ]}
              >
                {formatCurrency(filteredStats.balance)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Pie Chart - Expenses by Category */}
        {categoryData.expensePieData && categoryData.expensePieData.length > 0 && (
          <Card style={globalStyles.chartCard}>
            <Text style={globalStyles.chartTitle}>{STRINGS.EXPENSES_BY_CATEGORY}</Text>
            <PieChart
              data={categoryData.expensePieData}
              width={screenWidth - SPACING.md * 4}
              height={220}
              chartConfig={chartConfig}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="15"
              style={globalStyles.chart}
            />
          </Card>
        )}

        {/* Pie Chart - Income by Category */}
        {categoryData.incomePieData && categoryData.incomePieData.length > 0 && (
          <Card style={globalStyles.chartCard}>
            <Text style={globalStyles.chartTitle}>{STRINGS.INCOME_BY_CATEGORY}</Text>
            <PieChart
              data={categoryData.incomePieData}
              width={screenWidth - SPACING.md * 4}
              height={220}
              chartConfig={chartConfig}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="15"
              style={globalStyles.chart}
            />
          </Card>
        )}

        {/* Bar Chart - Total by Category */}
        {categoryData.topCategories.length > 0 && combinedBarData?.labels && combinedBarData?.datasets && (
          <Card style={globalStyles.chartCard}>
            <Text style={globalStyles.chartTitle}>{STRINGS.TOTAL_AMOUNT_BY_CATEGORY}</Text>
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
                yAxisLabel={currencySymbol}
                yAxisSuffix=""
                style={globalStyles.chart}
              />
            </ScrollView>
          </Card>
        )}

        {/* Bar Chart - Income by Category */}
        {categoryData.topCategories.some((cat) => cat.income > 0) && incomeBarData?.labels && incomeBarData?.datasets && (
          <Card style={globalStyles.chartCard}>
            <Text style={globalStyles.chartTitle}>{STRINGS.INCOME_BY_CATEGORY}</Text>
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
                yAxisLabel={currencySymbol}
                yAxisSuffix=""
                style={globalStyles.chart}
              />
            </ScrollView>
          </Card>
        )}

        {/* Bar Chart - Expense by Category */}
        {categoryData.topCategories.some((cat) => cat.expense > 0) && expenseBarData?.labels && expenseBarData?.datasets && (
          <Card style={globalStyles.chartCard}>
            <Text style={globalStyles.chartTitle}>{STRINGS.EXPENSE_BY_CATEGORY}</Text>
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
                yAxisLabel={currencySymbol}
                yAxisSuffix=""
                style={globalStyles.chart}
              />
            </ScrollView>
          </Card>
        )}

        <Card style={globalStyles.card}>
          <Text style={globalStyles.sectionTitle}>{STRINGS.RECENT_TRANSACTIONS}</Text>
          {filteredTransactions.slice(0, 5).map((tx, index) => {
            try {
              const safeId = tx?.id && typeof tx.id === 'string' ? tx.id : `tx-${index}`;
              const safeCategory = tx?.category && typeof tx.category === 'string' ? tx.category : STRINGS.UNCATEGORIZED;
              const safeAmount = typeof tx?.amount === 'number' && !isNaN(tx.amount) ? tx.amount : 0;
              const safeType = tx?.type === 'income' || tx?.type === 'expense' ? tx.type : 'expense';

              return (
                <View key={safeId} style={globalStyles.transactionRow}>
                  <View style={globalStyles.transactionInfo}>
                    <Text style={globalStyles.transactionCategory}>{safeCategory}</Text>
                    <Text style={globalStyles.transactionDate}>
                      {tx?.date ? formatDate(tx.date) : STRINGS.INVALID_DATE}
                    </Text>
                  </View>
                  <Text
                    style={[
                      globalStyles.transactionAmount,
                      safeType === 'income' ? globalStyles.incomeAmount : globalStyles.expenseAmount,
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
            <Text style={globalStyles.emptyTextMedium}>{STRINGS.NO_TRANSACTIONS_IN_PERIOD}</Text>
          )}
        </Card>
      </View>
    );
  };

  const renderSummaryView = () => {
    return (
      <View style={globalStyles.summaryContainer}>
        <Card style={globalStyles.summaryCard}>
          <Text style={globalStyles.summaryTitle}>{STRINGS.TOTAL_EXPENSES}</Text>
          <Text style={globalStyles.summaryAmount}>{formatCurrency(totalExpense)}</Text>
          <Text style={globalStyles.summarySubtext}>
            {STRINGS.ACCUMULATED_UNTIL} {formatDate(new Date())}
          </Text>
        </Card>
      </View>
    );
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <View style={globalStyles.viewSelector}>
        <TouchableOpacity
          style={[globalStyles.viewButton, activeView === 'charts' && globalStyles.viewButtonActive]}
          onPress={() => {
            try {
              setActiveView('charts');
            } catch (error) {
              console.log('Error setting active view:', error);
            }
          }}
        >
          <Text style={[globalStyles.viewButtonText, activeView === 'charts' && globalStyles.viewButtonTextActive]}>
            {STRINGS.CHARTS_VIEW}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[globalStyles.viewButton, activeView === 'summary' && globalStyles.viewButtonActive]}
          onPress={() => {
            try {
              setActiveView('summary');
            } catch (error) {
              console.log('Error setting active view:', error);
            }
          }}
        >
          <Text style={[globalStyles.viewButtonText, activeView === 'summary' && globalStyles.viewButtonTextActive]}>
            {STRINGS.SUMMARY_VIEW}
          </Text>
        </TouchableOpacity>
      </View>

      {activeView === 'charts' ? renderChartsView() : renderSummaryView()}
    </ScrollView>
  );
};

export default StatsScreen;

