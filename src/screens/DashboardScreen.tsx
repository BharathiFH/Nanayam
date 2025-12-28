/**
 * Dashboard Screen
 */

import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Card, LoadingSpinner } from '../components';
import { useTransactionStats } from '../hooks/useTransactionStats';
import { useAuth } from '../hooks/useAuth';
import { useFormatCurrency } from '../utils/formatters';
import { globalStyles } from '../styles/globalStyles';
import { STRINGS } from '../constants';
import type { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { loading: authLoading } = useAuth();
  const { totalIncome, totalExpense, balance, transactionCount } = useTransactionStats();
  const formatCurrency = useFormatCurrency();

  if (authLoading) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Card style={globalStyles.statsCard}>
        <Text style={globalStyles.label}>{t('DASHBOARD_INCOME')}</Text>
        <Text style={[globalStyles.amount, globalStyles.incomeAmount]}>
          {formatCurrency(totalIncome)}
        </Text>
      </Card>

      <Card style={globalStyles.statsCard}>
        <Text style={globalStyles.label}>{t('DASHBOARD_EXPENSE')}</Text>
        <Text style={[globalStyles.amount, globalStyles.expenseAmount]}>
          {formatCurrency(totalExpense)}
        </Text>
      </Card>

      <Card style={[globalStyles.statsCard, globalStyles.balanceCard] as any}>
        <Text style={globalStyles.label}>{t('DASHBOARD_BALANCE')}</Text>
        <Text
          style={[
            globalStyles.amount,
            balance >= 0 ? globalStyles.incomeAmount : globalStyles.expenseAmount,
          ]}
        >
          {formatCurrency(balance)}
        </Text>
      </Card>

      <View style={globalStyles.actionsContainer}>
        <Button
          title={t('TRANSACTIONS_ADD_TRANSACTION') || 'Add Transaction'}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('AddEditTransaction', { transaction: undefined });
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
          style={globalStyles.button}
        />
        <Button
          title={t('TRANSACTIONS_TITLE') || 'Transactions'}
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
          style={globalStyles.button}
        />
        <Button
          title={t('SETTINGS_TITLE') || 'Settings'}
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
          style={globalStyles.button}
        />
      </View>

      <Text style={globalStyles.transactionCount}>
        {transactionCount} {transactionCount === 1 ? STRINGS.TRANSACTION : STRINGS.TRANSACTIONS}
      </Text>
    </ScrollView>
  );
};

export default DashboardScreen;
