/**
 * Add/Edit Transaction Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input, CategoryInput } from '../components';
import { createTransaction, updateTransaction } from '../services/transactionService';
import { validateTransaction } from '../utils/validators';
import { COLORS, SPACING, FONT_SIZES, TRANSACTION_TYPES } from '../constants';
import type { RootStackParamList, Transaction } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type AddEditTransactionRouteProp = RouteProp<RootStackParamList, 'AddEditTransaction'>;

const AddEditTransactionScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AddEditTransactionRouteProp>();
  const { transaction } = route.params || {};

  const [type, setType] = useState<Transaction['type']>(
    transaction?.type || TRANSACTION_TYPES.INCOME
  );
  const [amount, setAmount] = useState(transaction?.amount.toString() || '');
  const [category, setCategory] = useState(transaction?.category || '');
  const [note, setNote] = useState(transaction?.note || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (loading) {
      return; // Prevent multiple simultaneous saves
    }

    try {
      // Validate inputs
      const validation = validateTransaction({ amount, category, type });
      
      if (!validation.isValid) {
        try {
          Alert.alert('Validation Error', validation.errors.join('\n'));
        } catch (alertError) {
          console.log('Error showing validation alert:', alertError);
        }
        return;
      }

      setLoading(true);
      
      // Safely parse amount
      const parsedAmount = parseFloat(String(amount).trim());
      if (isNaN(parsedAmount) || parsedAmount <= 0 || !isFinite(parsedAmount)) {
        throw new Error('Invalid amount');
      }

      // Validate and sanitize category
      const sanitizedCategory = String(category || '').trim();
      if (sanitizedCategory === '' || sanitizedCategory.length > 100) {
        throw new Error('Invalid category');
      }

      // Validate and sanitize note
      const sanitizedNote = String(note || '').trim();
      if (sanitizedNote.length > 500) {
        throw new Error('Note is too long (max 500 characters)');
      }

      // Convert date to ISO string for Firestore (rules require string format)
      let dateValue: string;
      try {
        if (transaction?.date) {
          // If editing, use existing date or convert to string
          if (typeof transaction.date === 'string') {
            const testDate = new Date(transaction.date);
            if (isNaN(testDate.getTime())) {
              throw new Error('Invalid date');
            }
            dateValue = transaction.date;
          } else if (transaction.date instanceof Date) {
            if (isNaN(transaction.date.getTime())) {
              throw new Error('Invalid date');
            }
            dateValue = transaction.date.toISOString();
          } else {
            // Handle Firestore timestamp or other formats
            const dateObj = new Date(transaction.date);
            if (isNaN(dateObj.getTime())) {
              throw new Error('Invalid date');
            }
            dateValue = dateObj.toISOString();
          }
        } else {
          // New transaction, use current date
          dateValue = new Date().toISOString();
        }
      } catch (dateError) {
        console.log('Date conversion error:', dateError);
        dateValue = new Date().toISOString(); // Fallback to current date
      }

      const transactionData = {
        type: type as 'income' | 'expense',
        amount: parsedAmount,
        category: sanitizedCategory,
        note: sanitizedNote,
        date: dateValue,
      };

      if (transaction?.id && typeof transaction.id === 'string' && transaction.id.trim() !== '') {
        await updateTransaction(transaction.id, transactionData);
      } else {
        await createTransaction(transactionData);
      }

      // Navigate back safely
      try {
        if (navigation && navigation.goBack) {
          navigation.goBack();
        }
      } catch (navError) {
        console.log('Navigation error:', navError);
      }
    } catch (error) {
      console.log('Save transaction error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save transaction';
      try {
        Alert.alert('Error', errorMessage);
      } catch (alertError) {
        console.log('Error showing alert:', alertError);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>
        {transaction ? t('transactions.editTransaction') : t('transactions.addTransaction')}
      </Text>

      <View style={styles.typeSelector}>
        <Button
          title={t('transactions.income')}
          onPress={() => {
            try {
              setType(TRANSACTION_TYPES.INCOME);
            } catch (error) {
              console.log('Error setting transaction type:', error);
            }
          }}
          variant={type === TRANSACTION_TYPES.INCOME ? 'primary' : 'outline'}
          style={styles.typeButton}
          disabled={loading}
        />
        <Button
          title={t('transactions.expense')}
          onPress={() => {
            try {
              setType(TRANSACTION_TYPES.EXPENSE);
            } catch (error) {
              console.log('Error setting transaction type:', error);
            }
          }}
          variant={type === TRANSACTION_TYPES.EXPENSE ? 'danger' : 'outline'}
          style={styles.typeButton}
          disabled={loading}
        />
      </View>

      <Input
        label={t('transactions.amount')}
        placeholder={t('transactions.amount')}
        value={amount}
        onChangeText={(text) => {
          try {
            // Only allow numbers and decimal point
            const sanitized = text.replace(/[^0-9.]/g, '');
            // Prevent multiple decimal points
            const parts = sanitized.split('.');
            const finalValue = parts.length > 2 
              ? parts[0] + '.' + parts.slice(1).join('')
              : sanitized;
            setAmount(finalValue);
          } catch (error) {
            console.log('Error handling amount input:', error);
          }
        }}
        keyboardType="numeric"
        maxLength={15}
      />

      <CategoryInput
        label={t('transactions.category')}
        placeholder={t('transactions.category')}
        value={category}
        onChangeText={setCategory}
      />

      <Input
        label={t('transactions.note')}
        placeholder={t('transactions.note')}
        value={note}
        onChangeText={(text) => {
          try {
            // Limit note length
            const sanitized = String(text || '').substring(0, 500);
            setNote(sanitized);
          } catch (error) {
            console.log('Error handling note input:', error);
          }
        }}
        multiline
        numberOfLines={4}
        maxLength={500}
      />

      <Button
        title={t('transactions.save')}
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={styles.saveButton}
      />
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
    marginBottom: SPACING.lg,
    color: COLORS.text,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  typeButton: {
    flex: 1,
  },
  saveButton: {
    marginTop: SPACING.md,
  },
});

export default AddEditTransactionScreen;
