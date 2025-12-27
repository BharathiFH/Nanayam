
import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute } from '@react-navigation/native';
import { firestore, auth } from '../services/firebase';

const AddEditTransactionScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { transaction } = route.params || {};

  const [type, setType] = useState(transaction ? transaction.type : 'income');
  const [amount, setAmount] = useState(transaction ? transaction.amount.toString() : '');
  const [category, setCategory] = useState(transaction ? transaction.category : '');
  const [note, setNote] = useState(transaction ? transaction.note : '');
  const [date, setDate] = useState(transaction ? new Date(transaction.date) : new Date());

  const handleSave = async () => {
    if (!auth.currentUser) {
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      return;
    }

    const transactionData = {
      type,
      amount: parseFloat(amount),
      category,
      note,
      date: date.toISOString(),
      userId: auth.currentUser.uid,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    };

    if (transaction) {
      await firestore.collection('transactions').doc(transaction.id).update(transactionData);
    } else {
      transactionData.createdAt = firestore.FieldValue.serverTimestamp();
      await firestore.collection('transactions').add(transactionData);
    }

    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {transaction ? t('transactions.editTransaction') : t('transactions.addTransaction')}
      </Text>
      
      <View style={styles.buttonRow}>
        <Button
          title={t('transactions.income')}
          onPress={() => setType('income')}
          color={type === 'income' ? '#4CAF50' : '#ccc'}
        />
        <Button
          title={t('transactions.expense')}
          onPress={() => setType('expense')}
          color={type === 'expense' ? '#F44336' : '#ccc'}
        />
      </View>

      <TextInput
        style={styles.input}
        placeholder={t('transactions.amount')}
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder={t('transactions.category')}
        value={category}
        onChangeText={setCategory}
      />
      <TextInput
        style={styles.input}
        placeholder={t('transactions.note')}
        value={note}
        onChangeText={setNote}
        multiline
      />
      <Button title={t('transactions.save')} onPress={handleSave} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
});

export default AddEditTransactionScreen;
