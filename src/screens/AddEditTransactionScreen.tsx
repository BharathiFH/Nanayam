/**
 * Add/Edit Transaction Screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity, Platform, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Button, Input, CategoryInput } from '../components';
import { createTransaction, updateTransaction } from '../services/transactionService';
import { validateTransaction } from '../utils/validators';
import { TRANSACTION_TYPES, STRINGS, COLORS, SPACING } from '../constants';
import { globalStyles } from '../styles/globalStyles';
import { formatDate } from '../utils/formatters';
import type { RootStackParamList, Transaction } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type AddEditTransactionRouteProp = RouteProp<RootStackParamList, 'AddEditTransaction'>;

const AddEditTransactionScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AddEditTransactionRouteProp>();
  const { transaction } = route.params || {};
  const insets = useSafeAreaInsets();

  const [type, setType] = useState<Transaction['type']>(
    transaction?.type || TRANSACTION_TYPES.INCOME
  );
  const [amount, setAmount] = useState(transaction?.amount.toString() || '');
  const [category, setCategory] = useState(transaction?.category || '');
  const [note, setNote] = useState(transaction?.note || '');
  const [loading, setLoading] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Initialize selected date from transaction or use current date
  const getInitialDate = (): Date => {
    if (transaction?.date) {
      try {
        if (typeof transaction.date === 'string') {
          const date = new Date(transaction.date);
          if (!isNaN(date.getTime())) {
            return date;
          }
        } else if (transaction.date instanceof Date) {
          if (!isNaN(transaction.date.getTime())) {
            return transaction.date;
          }
        } else if (transaction.date && typeof transaction.date === 'object') {
          const dateObj = transaction.date as any;
          if (dateObj.toDate && typeof dateObj.toDate === 'function') {
            return dateObj.toDate();
          } else if (dateObj.seconds && typeof dateObj.seconds === 'number') {
            return new Date(dateObj.seconds * 1000 + (dateObj.nanoseconds || 0) / 1000000);
          }
        }
      } catch (error) {
        console.log('Error parsing transaction date:', error);
      }
    }
    return new Date();
  };

  const [selectedDate, setSelectedDate] = useState<Date>(getInitialDate());

  const handleSave = async () => {
    if (loading) {
      return; // Prevent multiple simultaneous saves
    }

    try {
      // Validate inputs
      const validation = validateTransaction({ amount, category, type });
      
      if (!validation.isValid) {
        try {
          Alert.alert(t('ALERTS_VALIDATION_ERROR'), validation.errors.join('\n'));
        } catch (alertError) {
          console.log('Error showing validation alert:', alertError);
        }
        return;
      }

      setLoading(true);
      
      // Safely parse amount
      const parsedAmount = parseFloat(String(amount).trim());
      if (isNaN(parsedAmount) || parsedAmount <= 0 || !isFinite(parsedAmount)) {
        throw new Error(t('ALERTS_INVALID_AMOUNT'));
      }

      // Validate and sanitize category
      const sanitizedCategory = String(category || '').trim();
      if (sanitizedCategory === '' || sanitizedCategory.length > 100) {
        throw new Error(t('ALERTS_INVALID_CATEGORY'));
      }

      // Validate and sanitize note
      const sanitizedNote = String(note || '').trim();
      if (sanitizedNote.length > 500) {
        throw new Error(t('ALERTS_NOTE_TOO_LONG'));
      }

      // Convert selected date to ISO string for Firestore (rules require string format)
      let dateValue: string;
      try {
        if (!selectedDate || !(selectedDate instanceof Date) || isNaN(selectedDate.getTime())) {
          throw new Error('Invalid date');
        }
        dateValue = selectedDate.toISOString();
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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView 
        style={globalStyles.container} 
        contentContainerStyle={[
          globalStyles.content,
          { paddingBottom: 80 + Math.max(insets.bottom - 5, 0) }
        ]}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}

      >
      <Text style={globalStyles.title}>
        {transaction ? t('TRANSACTIONS_EDIT_TRANSACTION') : t('TRANSACTIONS_ADD_TRANSACTION')}
      </Text>

      <View style={globalStyles.typeSelector}>
        <Button
          title={t('TRANSACTIONS_INCOME')}
          onPress={() => {
            try {
              setType(TRANSACTION_TYPES.INCOME);
            } catch (error) {
              console.log('Error setting transaction type:', error);
            }
          }}
          variant={type === TRANSACTION_TYPES.INCOME ? 'primary' : 'outline'}
          style={globalStyles.typeButton}
          disabled={loading}
        />
        <Button
          title={t('TRANSACTIONS_EXPENSE')}
          onPress={() => {
            try {
              setType(TRANSACTION_TYPES.EXPENSE);
            } catch (error) {
              console.log('Error setting transaction type:', error);
            }
          }}
          variant={type === TRANSACTION_TYPES.EXPENSE ? 'danger' : 'outline'}
          style={globalStyles.typeButton}
          disabled={loading}
        />
      </View>

      <Input
        label={t('TRANSACTIONS_AMOUNT')}
        placeholder={t('TRANSACTIONS_AMOUNT')}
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
        label={t('TRANSACTIONS_CATEGORY')}
        placeholder={t('TRANSACTIONS_CATEGORY')}
        value={category}
        onChangeText={setCategory}
      />

      <Input
        label={t('TRANSACTIONS_NOTE')}
        placeholder={t('TRANSACTIONS_NOTE')}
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

      {/* More Options Toggle */}
      <TouchableOpacity
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          padding: SPACING.sm,
          marginTop: SPACING.sm,
          marginBottom: SPACING.md,
        }}
        onPress={() => setShowMoreOptions(!showMoreOptions)}
        activeOpacity={0.7}
      >
        <Text style={[globalStyles.textSmall, { color: COLORS.primary, marginRight: SPACING.xs }]}>
          {showMoreOptions ? t('TRANSACTIONS_HIDE_OPTIONS') : t('TRANSACTIONS_MORE_OPTIONS')}
        </Text>
        <Icon
          name={showMoreOptions ? 'expand-less' : 'expand-more'}
          size={20}
          color={COLORS.primary}
        />
      </TouchableOpacity>

      {/* More Options Section - Date Selection */}
      {showMoreOptions && (
        <View style={{ marginBottom: SPACING.md }}>
          <Text style={[globalStyles.label, { marginBottom: SPACING.xs }]}>
            {t('TRANSACTIONS_DATE')}
          </Text>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: SPACING.md,
              backgroundColor: COLORS.surface,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: COLORS.border,
            }}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.7}
          >
            <Text style={[globalStyles.text, { fontWeight: '500' }]}>
              {formatDate(selectedDate)}
            </Text>
            <Icon name="calendar-today" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, date) => {
                if (Platform.OS === 'android') {
                  setShowDatePicker(false);
                }
                if (event.type === 'set' && date) {
                  setSelectedDate(date);
                }
                if (Platform.OS === 'ios' && event.type === 'dismissed') {
                  setShowDatePicker(false);
                }
              }}
              maximumDate={new Date()}
            />
          )}
        </View>
      )}

      <Button
        title={t('TRANSACTIONS_SAVE')}
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={globalStyles.buttonMarginTop}
      />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddEditTransactionScreen;
