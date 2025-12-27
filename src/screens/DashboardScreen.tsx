/**
 * Dashboard Screen
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Card, LoadingSpinner } from '../components';
import { useTransactionStats } from '../hooks/useTransactionStats';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../utils/formatters';
import { COLORS, SPACING, FONT_SIZES } from '../constants';
import type { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { loading: authLoading } = useAuth();
  const { totalIncome, totalExpense, balance, transactionCount } = useTransactionStats();

  if (authLoading) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.statsCard}>
        <Text style={styles.label}>{t('dashboard.income')}</Text>
        <Text style={[styles.amount, styles.incomeAmount]}>
          {formatCurrency(totalIncome)}
        </Text>
      </Card>

      <Card style={styles.statsCard}>
        <Text style={styles.label}>{t('dashboard.expense')}</Text>
        <Text style={[styles.amount, styles.expenseAmount]}>
          {formatCurrency(totalExpense)}
        </Text>
      </Card>

      <Card style={[styles.statsCard, styles.balanceCard]}>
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

      <View style={styles.actionsContainer}>
        <Button
          title={t('transactions.addTransaction') || 'Add Transaction'}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('AddEditTransaction', { transaction: undefined });
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
          style={styles.button}
        />
        <Button
          title={t('transactions.title') || 'Transactions'}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('TransactionsList');
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
          variant="secondary"
          style={styles.button}
        />
        <Button
          title={t('settings.title') || 'Settings'}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('Settings');
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
          variant="outline"
          style={styles.button}
        />
      </View>

      <Text style={styles.transactionCount}>
        {transactionCount} {transactionCount === 1 ? 'transaction' : 'transactions'}
      </Text>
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
  statsCard: {
    marginBottom: SPACING.md,
  },
  balanceCard: {
    backgroundColor: COLORS.primary + '10',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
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
  actionsContainer: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  button: {
    width: '100%',
  },
  transactionCount: {
    textAlign: 'center',
    marginTop: SPACING.lg,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
});

export default DashboardScreen;
