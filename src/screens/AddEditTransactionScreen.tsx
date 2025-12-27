/**
 * Add/Edit Transaction Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input, CategoryInput } from '../components';
import { createTransaction, updateTransaction } from '../services/transactionService';
import { validateTransaction } from '../utils/validators';
import { COLORS, SPACING, FONT_SIZES, TRANSACTION_TYPES } from '../constants';
import type { RootStackParamList, Transaction } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProp = {
  params?: { transaction?: Transaction };
};

const AddEditTransactionScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp>();
  const { transaction } = route.params || {};

  const [type, setType] = useState<Transaction['type']>(
    transaction?.type || TRANSACTION_TYPES.INCOME
  );
  const [amount, setAmount] = useState(transaction?.amount.toString() || '');
  const [category, setCategory] = useState(transaction?.category || '');
  const [note, setNote] = useState(transaction?.note || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    const validation = validateTransaction({ amount, category, type });
    
    if (!validation.isValid) {
      Alert.alert('Validation Error', validation.errors.join('\n'));
      return;
    }

    try {
      setLoading(true);
      
      // Convert date to ISO string for Firestore (rules require string format)
      let dateValue: string;
      if (transaction?.date) {
        // If editing, use existing date or convert to string
        if (typeof transaction.date === 'string') {
          dateValue = transaction.date;
        } else if (transaction.date instanceof Date) {
          dateValue = transaction.date.toISOString();
        } else {
          // Handle Firestore timestamp or other formats
          const dateObj = new Date(transaction.date);
          dateValue = dateObj.toISOString();
        }
      } else {
        // New transaction, use current date
        dateValue = new Date().toISOString();
      }

      const transactionData = {
        type,
        amount: parseFloat(amount),
        category: category.trim(),
        note: note.trim(),
        date: dateValue,
      };

      if (transaction?.id) {
        await updateTransaction(transaction.id, transactionData);
      } else {
        await createTransaction(transactionData);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save transaction');
      console.error('Save transaction error:', error);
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
          onPress={() => setType(TRANSACTION_TYPES.INCOME)}
          variant={type === TRANSACTION_TYPES.INCOME ? 'primary' : 'outline'}
          style={styles.typeButton}
        />
        <Button
          title={t('transactions.expense')}
          onPress={() => setType(TRANSACTION_TYPES.EXPENSE)}
          variant={type === TRANSACTION_TYPES.EXPENSE ? 'danger' : 'outline'}
          style={styles.typeButton}
        />
      </View>

      <Input
        label={t('transactions.amount')}
        placeholder={t('transactions.amount')}
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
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
        onChangeText={setNote}
        multiline
        numberOfLines={4}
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
