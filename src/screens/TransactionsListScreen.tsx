/**
 * Transactions List Screen
 */

import React from 'react';
import { View, Text, FlatList, Alert, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Button, Card, LoadingSpinner } from '../components';
import { useTransactions } from '../hooks/useTransactions';
import { deleteTransaction } from '../services/transactionService';
import { useFormatCurrency, formatDate } from '../utils/formatters';
import { globalStyles } from '../styles/globalStyles';
import { STRINGS } from '../constants';
import type { RootStackParamList, Transaction } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const TransactionsListScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { transactions, loading, error } = useTransactions();
  const formatCurrency = useFormatCurrency();

  const handleDelete = (id: string) => {
    if (!id || typeof id !== 'string' || id.trim() === '') {
      console.log('Invalid transaction ID for deletion');
      return;
    }

    try {
      Alert.alert(
        t('transactions.delete') || STRINGS.DELETE,
        t('transactions.deleteConfirmation') || 'Are you sure you want to delete this transaction?',
        [
          {
            text: STRINGS.CANCEL,
            style: 'cancel',
          },
          {
            text: STRINGS.OK,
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
        : STRINGS.UNCATEGORIZED;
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
        <Card style={globalStyles.transactionCard}>
          <View style={globalStyles.transactionHeader}>
            <View style={globalStyles.transactionInfo}>
              <Text style={globalStyles.category}>{safeCategory}</Text>
              <Text style={globalStyles.note}>{safeNote}</Text>
              <Text style={globalStyles.date}>
                {item?.date ? formatDate(item.date) : STRINGS.INVALID_DATE}
              </Text>
            </View>
            <Text
              style={[
                globalStyles.amountLarge,
                safeType === 'income' ? globalStyles.incomeAmount : globalStyles.expenseAmount,
              ]}
            >
              {safeType === 'income' ? '+' : '-'}
              {formatCurrency(safeAmount)}
            </Text>
          </View>
          <View style={globalStyles.actions}>
            <Button
              title={t('transactions.editTransaction') || STRINGS.EDIT}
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
              style={globalStyles.actionButton}
            />
            <Button
              title={t('transactions.delete') || STRINGS.DELETE}
              onPress={() => {
                if (safeId) {
                  handleDelete(safeId);
                }
              }}
              variant="danger"
              style={globalStyles.actionButton}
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
      <View style={globalStyles.centerContainer}>
        <Text style={globalStyles.errorText}>{STRINGS.ERROR_LOADING_TRANSACTIONS}</Text>
      </View>
    );
  }

  if (transactions.length === 0) {
    return (
      <View style={globalStyles.centerContainer}>
        <Text style={globalStyles.emptyText}>{STRINGS.NO_TRANSACTIONS_YET}</Text>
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
          style={globalStyles.addButton}
        />
      </View>
    );
  }

  return (
    <View style={globalStyles.container}>
      <FlatList
        data={transactions}
        renderItem={renderItem}
        keyExtractor={(item) => item.id || Math.random().toString()}
        contentContainerStyle={globalStyles.listContent}
      />
      <TouchableOpacity
        style={globalStyles.fab}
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
