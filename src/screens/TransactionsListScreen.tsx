/**
 * Transactions List Screen
 */

import React from 'react';
import { View, Text, FlatList, Alert, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Button, Card, LoadingSpinner } from '../components';
import { useTransactions } from '../hooks/useTransactions';
import { useUserCategories } from '../hooks/useUserCategories';
import { useFormatCurrency, formatDate } from '../utils/formatters';
import { getCategoryEmoji } from '../utils/categoryEmoji';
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


  const renderItem = ({ item }: { item: Transaction }) => {
    try {
      const safeCategory = item?.category && typeof item.category === 'string' 
        ? item.category 
        : t('MESSAGES_UNCATEGORIZED');
      const safeNote = item?.note && typeof item.note === 'string' 
        ? item.note 
        : '';
      const safeAmount = typeof item?.amount === 'number' && !isNaN(item.amount) 
        ? item.amount 
        : 0;
      const safeType = item?.type === 'income' || item?.type === 'expense' 
        ? item.type 
        : 'expense';
      const safeId = item?.id && typeof item.id === 'string' 
        ? item.id 
        : null;

      const isIncome = safeType === 'income';
      const typeIcon = isIncome ? 'arrow-downward' : 'arrow-upward';
      const typeColor = isIncome ? '#4CAF50' : '#F44336';

      return (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('TransactionDetail', { transaction: item });
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
        >
          <Card style={[
            globalStyles.transactionCard,
            { borderLeftColor: typeColor }
          ]}>
            <View style={globalStyles.transactionHeader}>
              {/* Left side - Icon and Info */}
              <View style={globalStyles.transactionLeftSection}>
                <View style={[
                  globalStyles.transactionIconContainer,
                  { backgroundColor: isIncome ? '#4CAF5020' : '#F4433620' }
                ]}>
                  <Icon 
                    name={typeIcon} 
                    size={24} 
                    color={typeColor}
                  />
                </View>
                <View style={globalStyles.transactionInfo}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 20, marginRight: SPACING.xs }}>
                      {getCategoryEmoji(safeCategory, categories)}
                    </Text>
                    <Text style={globalStyles.category}>{safeCategory}</Text>
                  </View>
                  {safeNote ? (
                    <Text style={globalStyles.note} numberOfLines={1}>{safeNote}</Text>
                  ) : null}
                  <View style={globalStyles.transactionDateRow}>
                    <Icon name="calendar-today" size={12} color="#999" />
                    <Text style={globalStyles.date}>
                      {item?.date ? formatDate(item.date) : t('MESSAGES_INVALID_DATE')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Right side - Amount */}
              <View style={globalStyles.transactionAmountContainer}>
                <Text
                  style={[
                    globalStyles.amountLarge,
                    { color: typeColor }
                  ]}
                >
                  {isIncome ? '+' : '-'}
                  {formatCurrency(safeAmount)}
                </Text>
              </View>
            </View>
          </Card>
        </TouchableOpacity>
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
        <Text style={globalStyles.errorText}>{t('MESSAGES_ERROR_LOADING_TRANSACTIONS')}</Text>
      </View>
    );
  }

  if (transactions.length === 0) {
    return (
      <View style={[globalStyles.container, globalStyles.centerContainer, { padding: SPACING.xl }]}>
        <View style={globalStyles.emptyStateContainer}>
          <View style={globalStyles.emptyStateIconContainer}>
            <Icon name="receipt-long" size={64} color="#CCCCCC" />
          </View>
          <Text style={globalStyles.emptyStateTitle}>{t('MESSAGES_NO_TRANSACTIONS_YET_TITLE')}</Text>
          <Text style={globalStyles.emptyStateSubtitle}>
            {t('MESSAGES_START_TRACKING_MESSAGE')}
          </Text>
          <Button
            title={t('TRANSACTIONS_ADD_TRANSACTION')}
            onPress={() => {
              try {
                if (navigation && navigation.navigate) {
                  navigation.navigate('AddEditTransaction', { transaction: undefined });
                }
              } catch (error) {
                console.log('Navigation error:', error);
              }
            }}
            style={globalStyles.addButton}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={globalStyles.container}>
      <FlatList
        data={transactions}
        renderItem={renderItem}
        keyExtractor={(item) => item.id || Math.random().toString()}
        contentContainerStyle={[
          globalStyles.listContent,
          {
            paddingBottom: 60 + Math.max(insets.bottom - 5, 0) + SPACING.lg + 64 + SPACING.md, // Tab bar + FAB height + extra padding
          },
        ]}
        showsVerticalScrollIndicator={false}
      />
      <TouchableOpacity
        style={[
          globalStyles.fab,
          {
            bottom: 60 + Math.max(insets.bottom - 5, 0) + SPACING.lg, // Tab bar height + safe area + padding
          },
        ]}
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

export default TransactionsListScreen;
