/**
 * Account Screen
 */

import React from 'react';
import { Text, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '../components';
import { useTransactionStats } from '../hooks/useTransactionStats';
import { useFormatCurrency } from '../utils/formatters';
import { globalStyles } from '../styles/globalStyles';
import { STRINGS } from '../constants';

const AccountScreen: React.FC = () => {
  const { t } = useTranslation();
  const { totalIncome, totalExpense, balance } = useTransactionStats();
  const formatCurrency = useFormatCurrency();

  console.log('AccountScreen: Rendering', { totalIncome, totalExpense, balance });

  try {
    return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={globalStyles.title}>{t('COMMON_FINANCIAL_SUMMARY')}</Text>

      <Card style={[globalStyles.card, globalStyles.cardPadding] as any}>
        <Text style={globalStyles.labelMedium}>{t('DASHBOARD_INCOME')}</Text>
        <Text style={[globalStyles.amount, globalStyles.incomeAmount]}>
          {formatCurrency(totalIncome)}
        </Text>
      </Card>

      <Card style={[globalStyles.card, globalStyles.cardPadding] as any}>
        <Text style={globalStyles.labelMedium}>{t('DASHBOARD_EXPENSE')}</Text>
        <Text style={[globalStyles.amount, globalStyles.expenseAmount]}>
          {formatCurrency(totalExpense)}
        </Text>
      </Card>

      <Card style={[globalStyles.card, globalStyles.cardPadding, globalStyles.balanceCard] as any}>
        <Text style={globalStyles.labelMedium}>{t('DASHBOARD_BALANCE')}</Text>
        <Text
          style={[
            globalStyles.amount,
            balance >= 0 ? globalStyles.incomeAmount : globalStyles.expenseAmount,
          ]}
        >
          {formatCurrency(balance)}
        </Text>
      </Card>
    </ScrollView>
    );
  } catch (error) {
    console.error('AccountScreen Error:', error);
    return (
      <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
        <Text style={globalStyles.title}>{t('COMMON_ACCOUNT')}</Text>
        <Text style={globalStyles.errorText}>
          {t('MESSAGES_SOMETHING_WENT_WRONG')}
        </Text>
        <Text style={globalStyles.textSmall}>
          {error instanceof Error ? error.message : String(error)}
        </Text>
      </ScrollView>
    );
  }
};

export default AccountScreen;

