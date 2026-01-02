/**
 * Transactions List Screen
 */

import React, { useState } from 'react';
import { View, Text, FlatList, Alert, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Button, Card, LoadingSpinner, SwipeableRow } from '../components';
import { useTransactions } from '../hooks/useTransactions';
import { useUserCategories } from '../hooks/useUserCategories';
import { useFormatCurrency, formatDate } from '../utils/formatters';
import { getCategoryEmoji } from '../utils/categoryEmoji';
import { deleteTransaction } from '../services/transactionService';
import { globalStyles } from '../styles/globalStyles';
import { STRINGS, SPACING, COLORS } from '../constants';
import type { RootStackParamList, Transaction } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const TransactionsListScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { transactions, loading, error } = useTransactions();
  const { categories } = useUserCategories();
  const formatCurrency = useFormatCurrency();
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
console.log('transactions', { transactions, loading, error });
const handleDeletePress = (transaction: Transaction) => {
  const transactionId = transaction?.id;
  if (!transactionId || typeof transactionId !== 'string') {
    console.log('Invalid transaction ID for deletion');
    return;
  }

  try {
    Alert.alert(
      t('TRANSACTIONS_DELETE'),
      t('TRANSACTIONS_DELETE_CONFIRMATION'),
      [
        {
          text: t('COMMON_CANCEL'),
          style: 'cancel',
        },
        {
          text: t('COMMON_DELETE'),
          style: 'destructive',
          onPress: async () => {
            try {
              setDeletingIds(prev => new Set(prev).add(transactionId));
              await deleteTransaction(transactionId);
            } catch (error) {
              console.log('Delete transaction error:', error);
              const errorMessage =
                error instanceof Error
                  ? error.message
                  : 'Failed to delete transaction';
              Alert.alert(t('ALERTS_ERROR'), errorMessage);
            } finally {
              setDeletingIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(transactionId);
                return newSet;
              });
            }
          },
        },
      ],
      { cancelable: true },
    );
  } catch (error) {
    console.log('Error showing delete confirmation:', error);
  }
};

const renderItem = ({ item }: { item: Transaction }) => {
  try {
    const safeCategory =
      item?.category && typeof item.category === 'string'
        ? item.category
        : t('MESSAGES_UNCATEGORIZED');
    const safeNote =
      item?.note && typeof item.note === 'string' ? item.note : '';
    const safeAmount =
      typeof item?.amount === 'number' && !isNaN(item.amount) ? item.amount : 0;
    const safeType =
      item?.type === 'income' || item?.type === 'expense'
        ? item.type
        : 'expense';
    const safeId = item?.id && typeof item.id === 'string' ? item.id : null;

    const isIncome = safeType === 'income';
    const typeIcon = isIncome ? 'arrow-downward' : 'arrow-upward';
    const typeColor = isIncome ? COLORS.income : COLORS.expense;
    const cardBgStyle = isIncome
      ? globalStyles.transactionCardIncome
      : globalStyles.transactionCardExpense;

    const isDeleting = deletingIds.has(safeId || '');

    return (
      <SwipeableRow
        onDeletePress={() => handleDeletePress(item)}
        onDelete={() => {}} // Not used, deletion happens in confirmation
        disabled={isDeleting}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('TransactionDetail', { transaction: item });
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
          disabled={isDeleting}
        >
          <Card
            style={[
              globalStyles.transactionCard,
              cardBgStyle,
              isDeleting && { opacity: 0.5 },
            ]}
          >
            <View style={globalStyles.transactionHeader}>
              {/* Left side - Icon and Info */}
              <View style={globalStyles.transactionLeftSection}>
                <View style={globalStyles.transactionIconContainer}>
                  <Text style={{ fontSize: 36 }}>
                    {getCategoryEmoji(safeCategory, categories)}
                  </Text>
                </View>
                <View style={globalStyles.transactionInfo}>
                  <Text
                    style={[
                      globalStyles.category,
                      {
                        fontSize: 17,
                        fontWeight: '600',
                        marginBottom: SPACING.xs,
                        color: COLORS.text,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {safeCategory}
                  </Text>
                  {safeNote ? (
                    <Text
                      style={[
                        globalStyles.note,
                        {
                          fontSize: 14,
                          color: COLORS.textSecondary,
                          marginBottom: SPACING.xs,
                        },
                      ]}
                      numberOfLines={2}
                    >
                      {safeNote}
                    </Text>
                  ) : null}
                  <View style={globalStyles.transactionDateRow}>
                    <Icon
                      name="calendar-today"
                      size={14}
                      color={COLORS.textSecondary}
                    />
                    <Text
                      style={[
                        globalStyles.date,
                        { fontSize: 13, color: COLORS.textSecondary },
                      ]}
                    >
                      {item?.date
                        ? formatDate(item.date)
                        : t('MESSAGES_INVALID_DATE')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Right side - Amount */}
              <View style={globalStyles.transactionAmountContainer}>
                <View
                  style={{
                    backgroundColor: isIncome ? '#4CAF5015' : '#F4433615',
                    paddingHorizontal: SPACING.sm,
                    paddingVertical: SPACING.xs,
                    borderRadius: 12,
                    alignItems: 'flex-end',
                  }}
                >
                  <Text
                    style={[
                      globalStyles.amountLarge,
                      {
                        color: typeColor,
                        fontSize: 18,
                        fontWeight: '700',
                        letterSpacing: 0.5,
                      },
                    ]}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(safeAmount)}
                  </Text>
                </View>
              </View>
            </View>
          </Card>
        </TouchableOpacity>
      </SwipeableRow>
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
    <View style={globalStyles.centerContainer}>
      <Text style={globalStyles.errorText}>
        {t('MESSAGES_ERROR_LOADING_TRANSACTIONS')}
      </Text>
    </View>
  );
}

if (transactions.length === 0) {
  return (
    <View
      style={[
        globalStyles.container,
        globalStyles.centerContainer,
        { padding: SPACING.xl, backgroundColor: '#F8F9FA' },
      ]}
    >
      <View style={globalStyles.emptyStateContainer}>
        <View
          style={[
            globalStyles.emptyStateIconContainer,
            {
              backgroundColor: COLORS.primary + '15',
              borderRadius: 60,
              width: 120,
              height: 120,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: SPACING.lg,
            },
          ]}
        >
          <Icon name="receipt-long" size={64} color={COLORS.primary} />
        </View>
        <Text
          style={[
            globalStyles.emptyStateTitle,
            { fontSize: 24, fontWeight: '700', marginBottom: SPACING.sm },
          ]}
        >
          {t('MESSAGES_NO_TRANSACTIONS_YET_TITLE')}
        </Text>
        <Text
          style={[
            globalStyles.emptyStateSubtitle,
            {
              fontSize: 16,
              color: COLORS.textSecondary,
              textAlign: 'center',
              marginBottom: SPACING.xl,
            },
          ]}
        >
          {t('MESSAGES_START_TRACKING_MESSAGE')}
        </Text>
        <Button
          title={t('TRANSACTIONS_ADD_TRANSACTION')}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('AddEditTransaction', {
                  transaction: undefined,
                });
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
          style={[globalStyles.addButton, { minWidth: 200 }]}
          variant="primary"
        />
      </View>
    </View>
  );
}

return (
  <View style={[globalStyles.container, { backgroundColor: '#F8F9FA' }]}>
    <FlatList
      data={transactions}
      renderItem={renderItem}
      keyExtractor={item => item.id || Math.random().toString()}
      contentContainerStyle={[
        globalStyles.listContent,
        {
          paddingTop: SPACING.md,
          paddingBottom:
            60 +
            Math.max(insets.bottom - 5, 0) +
            SPACING.lg +
            64 +
            SPACING.md, // Tab bar + FAB height + extra padding
        },
      ]}
      showsVerticalScrollIndicator={false}
      ItemSeparatorComponent={() => <View style={{ height: SPACING.xs }} />}
    />
    <TouchableOpacity
      style={[
        globalStyles.fab,
        {
          bottom: 60 + Math.max(insets.bottom - 5, 0) + SPACING.lg, // Tab bar height + safe area + padding
          shadowColor: COLORS.primary,
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        },
      ]}
      onPress={() => {
        try {
          if (navigation && navigation.navigate) {
            navigation.navigate('AddEditTransaction', {
              transaction: undefined,
            });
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

export default TransactionsListScreen;
