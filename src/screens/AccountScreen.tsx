/**
 * Account Screen
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '../components';
import { useTransactionStats } from '../hooks/useTransactionStats';
import { formatCurrency } from '../utils/formatters';
import { COLORS, SPACING, FONT_SIZES } from '../constants';

const AccountScreen: React.FC = () => {
  const { t } = useTranslation();
  const { totalIncome, totalExpense, balance } = useTransactionStats();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Financial Summary</Text>

      <Card style={styles.card}>
        <Text style={styles.label}>{t('dashboard.income')}</Text>
        <Text style={[styles.amount, styles.incomeAmount]}>
          {formatCurrency(totalIncome)}
        </Text>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.label}>{t('dashboard.expense')}</Text>
        <Text style={[styles.amount, styles.expenseAmount]}>
          {formatCurrency(totalExpense)}
        </Text>
      </Card>

      <Card style={[styles.card, styles.balanceCard]}>
        <Text style={styles.label}>{t('dashboard.balance')}</Text>
        <Text
          style={[
            styles.amount,
            balance >= 0 ? styles.incomeAmount : styles.expenseAmount,
          ]}
        >
          {formatCurrency(balance)}
        </Text>
      </Card>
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
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  card: {
    marginBottom: SPACING.md,
    padding: SPACING.lg,
  },
  balanceCard: {
    backgroundColor: COLORS.primary + '10',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  label: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  amount: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
  },
  incomeAmount: {
    color: COLORS.income,
  },
  expenseAmount: {
    color: COLORS.expense,
  },
});

export default AccountScreen;

