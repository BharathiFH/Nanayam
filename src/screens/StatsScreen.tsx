/**
 * Stats Screen
 */

import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '../components';
import { useTransactions } from '../hooks/useTransactions';
import { useTransactionStats } from '../hooks/useTransactionStats';
import { formatCurrency, formatDate } from '../utils/formatters';
import { COLORS, SPACING, FONT_SIZES } from '../constants';
import type { Transaction } from '../types';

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

    return transactions.filter((tx) => {
      const txDate = new Date(tx.date);
      return txDate >= startDate && txDate <= endDate;
    });
  }, [transactions, filterType]);

  const filteredStats = useMemo(() => {
    let income = 0;
    let expense = 0;

    filteredTransactions.forEach((tx) => {
      if (tx.type === 'income') {
        income += tx.amount || 0;
      } else {
        expense += tx.amount || 0;
      }
    });

    return { income, expense, balance: income - expense };
  }, [filteredTransactions]);

  const renderChartsView = () => {
    // Simple chart representation - in a full implementation, you'd use a charting library
    return (
      <View style={styles.chartsContainer}>
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'monthly' && styles.filterButtonActive]}
            onPress={() => setFilterType('monthly')}
          >
            <Text style={[styles.filterText, filterType === 'monthly' && styles.filterTextActive]}>
              Monthly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'yearly' && styles.filterButtonActive]}
            onPress={() => setFilterType('yearly')}
          >
            <Text style={[styles.filterText, filterType === 'yearly' && styles.filterTextActive]}>
              Yearly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'custom' && styles.filterButtonActive]}
            onPress={() => setFilterType('custom')}
          >
            <Text style={[styles.filterText, filterType === 'custom' && styles.filterTextActive]}>
              Custom
            </Text>
          </TouchableOpacity>
        </View>

        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Transaction Overview</Text>
          <View style={styles.chartPlaceholder}>
            <Text style={styles.chartPlaceholderText}>
              Chart visualization would appear here
            </Text>
            <Text style={styles.chartStatsText}>
              Income: {formatCurrency(filteredStats.income)}
            </Text>
            <Text style={styles.chartStatsText}>
              Expense: {formatCurrency(filteredStats.expense)}
            </Text>
            <Text style={styles.chartStatsText}>
              Balance: {formatCurrency(filteredStats.balance)}
            </Text>
          </View>
        </Card>

        <Card style={styles.transactionsCard}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {filteredTransactions.slice(0, 5).map((tx) => (
            <View key={tx.id} style={styles.transactionRow}>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionCategory}>{tx.category}</Text>
                <Text style={styles.transactionDate}>{formatDate(tx.date)}</Text>
              </View>
              <Text
                style={[
                  styles.transactionAmount,
                  tx.type === 'income' ? styles.incomeAmount : styles.expenseAmount,
                ]}
              >
                {tx.type === 'income' ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </Text>
            </View>
          ))}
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
          onPress={() => setActiveView('charts')}
        >
          <Text style={[styles.viewButtonText, activeView === 'charts' && styles.viewButtonTextActive]}>
            Charts View
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.viewButton, activeView === 'summary' && styles.viewButtonActive]}
          onPress={() => setActiveView('summary')}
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
  chartPlaceholder: {
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  chartPlaceholderText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  chartStatsText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginTop: SPACING.xs,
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

