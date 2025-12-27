/**
 * Transactions List Screen
 */

import React from 'react';
import { View, Text, FlatList, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Button, Card, LoadingSpinner } from '../components';
import { useTransactions } from '../hooks/useTransactions';
import { deleteTransaction } from '../services/transactionService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { COLORS, SPACING, FONT_SIZES } from '../constants';
import type { RootStackParamList, Transaction } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const TransactionsListScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { transactions, loading, error } = useTransactions();

  const handleDelete = (id: string) => {
    if (!id || typeof id !== 'string' || id.trim() === '') {
      console.log('Invalid transaction ID for deletion');
      return;
    }

    try {
      Alert.alert(
        t('transactions.delete') || 'Delete',
        t('transactions.deleteConfirmation') || 'Are you sure you want to delete this transaction?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'OK',
            onPress: async () => {
              try {
                await deleteTransaction(id);
              } catch (error) {
                console.log('Delete transaction error:', error);
                const errorMessage = error instanceof Error ? error.message : 'Failed to delete transaction';
                try {
                  Alert.alert('Error', errorMessage);
                } catch (alertError) {
                  console.log('Error showing delete alert:', alertError);
                }
              }
            },
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      console.log('Error showing delete confirmation:', error);
    }
  };

  const renderItem = ({ item }: { item: Transaction }) => {
    try {
      const safeCategory = item?.category && typeof item.category === 'string' 
        ? item.category 
        : 'Uncategorized';
      const safeNote = item?.note && typeof item.note === 'string' 
        ? item.note 
        : 'No note';
      const safeAmount = typeof item?.amount === 'number' && !isNaN(item.amount) 
        ? item.amount 
        : 0;
      const safeType = item?.type === 'income' || item?.type === 'expense' 
        ? item.type 
        : 'expense';
      const safeId = item?.id && typeof item.id === 'string' 
        ? item.id 
        : null;

      return (
        <Card style={styles.transactionCard}>
          <View style={styles.transactionHeader}>
            <View style={styles.transactionInfo}>
              <Text style={styles.category}>{safeCategory}</Text>
              <Text style={styles.note}>{safeNote}</Text>
              <Text style={styles.date}>
                {item?.date ? formatDate(item.date) : 'Invalid Date'}
              </Text>
            </View>
            <Text
              style={[
                styles.amount,
                safeType === 'income' ? styles.incomeAmount : styles.expenseAmount,
              ]}
            >
              {safeType === 'income' ? '+' : '-'}
              {formatCurrency(safeAmount)}
            </Text>
          </View>
          <View style={styles.actions}>
            <Button
              title={t('transactions.editTransaction') || 'Edit'}
              onPress={() => {
                try {
                  if (navigation && navigation.navigate) {
                    navigation.navigate('AddEditTransaction', { transaction: item });
                  }
                } catch (error) {
                  console.log('Navigation error:', error);
                }
              }}
              variant="outline"
              style={styles.actionButton}
            />
            <Button
              title={t('transactions.delete') || 'Delete'}
              onPress={() => {
                if (safeId) {
                  handleDelete(safeId);
                }
              }}
              variant="danger"
              style={styles.actionButton}
            />
          </View>
        </Card>
      );
    } catch (error) {
      console.log('Error rendering transaction item:', error);
      return null;
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error loading transactions</Text>
      </View>
    );
  }

  if (transactions.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No transactions yet</Text>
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
          style={styles.addButton}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderItem}
        keyExtractor={(item) => item.id || Math.random().toString()}
        contentContainerStyle={styles.listContent}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          try {
            if (navigation && navigation.navigate) {
              navigation.navigate('AddEditTransaction', { transaction: undefined });
            }
          } catch (error) {
            console.log('Navigation error:', error);
          }
        }}
        activeOpacity={0.8}
      >
        <Icon name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: SPACING.md,
  },
  transactionCard: {
    marginBottom: SPACING.md,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  transactionInfo: {
    flex: 1,
  },
  category: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  note: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  date: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  amount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    marginLeft: SPACING.md,
  },
  incomeAmount: {
    color: COLORS.income,
  },
  expenseAmount: {
    color: COLORS.expense,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionButton: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  addButton: {
    minWidth: 200,
  },
  errorText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.error,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});

export default TransactionsListScreen;
