/**
 * Transaction Detail Screen
 */

import React from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Button, Card } from '../components';
import { deleteTransaction } from '../services/transactionService';
import { useUserCategories } from '../hooks/useUserCategories';
import { useFormatCurrency, formatDate } from '../utils/formatters';
import { getCategoryEmoji } from '../utils/categoryEmoji';
import { globalStyles } from '../styles/globalStyles';
import { STRINGS, COLORS, SPACING, FONT_SIZES } from '../constants';
import type { RootStackParamList, Transaction } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type TransactionDetailRouteProp = RouteProp<RootStackParamList, 'TransactionDetail'>;

const TransactionDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<TransactionDetailRouteProp>();
  const { transaction } = route.params || {};
  const { categories } = useUserCategories();
  const formatCurrency = useFormatCurrency();

  if (!transaction) {
    return (
      <View style={[globalStyles.container, globalStyles.centerContainer]}>
        <Text style={globalStyles.errorText}>Transaction not found</Text>
        <Button
          title="Go Back"
          onPress={() => navigation.goBack()}
          style={{ marginTop: SPACING.md }}
        />
      </View>
    );
  }

  const safeCategory = transaction?.category && typeof transaction.category === 'string' 
    ? transaction.category 
    : STRINGS.UNCATEGORIZED;
  const safeNote = transaction?.note && typeof transaction.note === 'string' 
    ? transaction.note 
    : 'No note';
  const safeAmount = typeof transaction?.amount === 'number' && !isNaN(transaction.amount) 
    ? transaction.amount 
    : 0;
  const safeType = transaction?.type === 'income' || transaction?.type === 'expense' 
    ? transaction.type 
    : 'expense';
  const safeId = transaction?.id && typeof transaction.id === 'string' 
    ? transaction.id 
    : null;

  const isIncome = safeType === 'income';
  const typeIcon = isIncome ? 'arrow-downward' : 'arrow-upward';
  const typeColor = isIncome ? '#4CAF50' : '#F44336';

  const handleDelete = () => {
    if (!safeId || typeof safeId !== 'string' || safeId.trim() === '') {
      console.log('Invalid transaction ID for deletion');
      return;
    }

    try {
      Alert.alert(
        t('TRANSACTIONS_DELETE') || STRINGS.DELETE,
        t('TRANSACTIONS_DELETE_CONFIRMATION') || 'Are you sure you want to delete this transaction?',
        [
          {
            text: STRINGS.CANCEL,
            style: 'cancel',
          },
          {
            text: STRINGS.OK,
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteTransaction(safeId);
                navigation.goBack();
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

  const handleEdit = () => {
    try {
      if (navigation && navigation.navigate) {
        navigation.navigate('AddEditTransaction', { transaction });
      }
    } catch (error) {
      console.log('Navigation error:', error);
    }
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      {/* Transaction Header Card */}
      <Card style={[
        globalStyles.transactionCard,
        { borderLeftColor: typeColor, marginBottom: SPACING.lg }
      ]}>
        <View style={globalStyles.transactionHeader}>
          <View style={globalStyles.transactionLeftSection}>
            <View style={[
              globalStyles.transactionIconContainer,
              { backgroundColor: isIncome ? '#4CAF5020' : '#F4433620' }
            ]}>
              <Icon 
                name={typeIcon} 
                size={32} 
                color={typeColor}
              />
            </View>
            <View style={globalStyles.transactionInfo}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm }}>
                <Text style={{ fontSize: 32, marginRight: SPACING.sm }}>
                  {getCategoryEmoji(safeCategory, categories)}
                </Text>
                <Text style={[globalStyles.category, { fontSize: 24 }]}>
                  {safeCategory}
                </Text>
              </View>
              <Text
                style={[
                  globalStyles.amountLarge,
                  { color: typeColor, fontSize: 28, marginBottom: SPACING.xs }
                ]}
              >
                {isIncome ? '+' : '-'}
                {formatCurrency(safeAmount)}
              </Text>
              <View style={globalStyles.transactionDateRow}>
                <Icon name="calendar-today" size={14} color="#999" />
                <Text style={[globalStyles.date, { fontSize: 14 }]}>
                  {transaction?.date ? formatDate(transaction.date) : STRINGS.INVALID_DATE}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Card>

      {/* Transaction Details Card */}
      <Card style={globalStyles.transactionCard}>
        <Text style={[globalStyles.sectionTitle, { marginBottom: SPACING.md }]}>
          Transaction Details
        </Text>

        <View style={globalStyles.detailRow}>
          <View style={globalStyles.detailLabelContainer}>
            <Icon name="category" size={20} color={COLORS.textSecondary} />
            <Text style={globalStyles.detailLabel}>Category</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 2 }}>
            <Text style={{ fontSize: 24, marginRight: SPACING.sm }}>
              {getCategoryEmoji(safeCategory, categories)}
            </Text>
            <Text style={globalStyles.detailValue}>{safeCategory}</Text>
          </View>
        </View>

        <View style={globalStyles.detailRow}>
          <View style={globalStyles.detailLabelContainer}>
            <Icon name="account-balance-wallet" size={20} color={COLORS.textSecondary} />
            <Text style={globalStyles.detailLabel}>Type</Text>
          </View>
          <View style={[
            globalStyles.typeBadge,
            { backgroundColor: isIncome ? '#4CAF5020' : '#F4433620' }
          ]}>
            <Text style={[globalStyles.typeBadgeText, { color: typeColor }]}>
              {isIncome ? 'Income' : 'Expense'}
            </Text>
          </View>
        </View>

        <View style={globalStyles.detailRow}>
          <View style={globalStyles.detailLabelContainer}>
            <Icon name="attach-money" size={20} color={COLORS.textSecondary} />
            <Text style={globalStyles.detailLabel}>Amount</Text>
          </View>
          <Text style={[globalStyles.detailValue, { color: typeColor, fontWeight: 'bold' }]}>
            {formatCurrency(safeAmount)}
          </Text>
        </View>

        <View style={globalStyles.detailRow}>
          <View style={globalStyles.detailLabelContainer}>
            <Icon name="calendar-today" size={20} color={COLORS.textSecondary} />
            <Text style={globalStyles.detailLabel}>Date</Text>
          </View>
          <Text style={globalStyles.detailValue}>
            {transaction?.date ? formatDate(transaction.date) : STRINGS.INVALID_DATE}
          </Text>
        </View>

        {safeNote && safeNote !== 'No note' && (
          <View style={[globalStyles.detailRow, { alignItems: 'flex-start' }]}>
            <View style={globalStyles.detailLabelContainer}>
              <Icon name="notes" size={20} color={COLORS.textSecondary} />
              <Text style={globalStyles.detailLabel}>Note</Text>
            </View>
            <Text style={[globalStyles.detailValue, { flex: 1, textAlign: 'right' }]}>
              {safeNote}
            </Text>
          </View>
        )}
      </Card>

      {/* Action Buttons */}
      <View style={{ gap: SPACING.md, marginTop: SPACING.md }}>
        <Button
          title={t('TRANSACTIONS_EDIT_TRANSACTION') || STRINGS.EDIT}
          onPress={handleEdit}
          style={globalStyles.buttonMarginTop}
        />
        <Button
          title={t('TRANSACTIONS_DELETE') || STRINGS.DELETE}
          onPress={handleDelete}
          variant="danger"
        />
      </View>
    </ScrollView>
  );
};

export default TransactionDetailScreen;

