
import React, { useState, useEffect } from 'react';
import { View, Text, Button } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { firestore, auth } from '../services/firebase';

const DashboardScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);

  useEffect(() => {
    if (!auth.currentUser) {
      return;
    }

    const unsubscribe = firestore
      .collection('transactions')
      .where('userId', '==', auth.currentUser.uid)
      .onSnapshot(
        snapshot => {
          if (!snapshot) {
            console.warn('⚠️ Invalid snapshot received');
            setIncome(0);
            setExpense(0);
            return;
          }
          let totalIncome = 0;
          let totalExpense = 0;
          snapshot.forEach(doc => {
            const transaction = doc.data();
            if (transaction.type === 'income') {
              totalIncome += transaction.amount || 0;
            } else {
              totalExpense += transaction.amount || 0;
            }
          });
          setIncome(totalIncome);
          setExpense(totalExpense);
        },
        error => {
          console.error('❌ Firestore snapshot error:', error);
          setIncome(0);
          setExpense(0);
        }
      );

    return () => unsubscribe();
  }, []);

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text>{t('dashboard.income')}: {income}</Text>
      <Text>{t('dashboard.expense')}: {expense}</Text>
      <Text>{t('dashboard.balance')}: {income - expense}</Text>
      <Button
        title={t('transactions.addTransaction')}
        onPress={() => navigation.navigate('AddEditTransaction', { transaction: null })}
      />
      <Button
        title={t('transactions.title')}
        onPress={() => navigation.navigate('TransactionsList')}
      />
      <Button
        title={t('settings.title')}
        onPress={() => navigation.navigate('Settings')}
      />
    </View>
  );
};

export default DashboardScreen;
