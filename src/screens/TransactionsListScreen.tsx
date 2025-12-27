
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Button, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { firestore, auth } from '../services/firebase';

const TransactionsListScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    if (!auth.currentUser) {
      return;
    }

    const unsubscribe = firestore
      .collection('transactions')
      .where('userId', '==', auth.currentUser.uid)
      .orderBy('date', 'desc')
      .onSnapshot(snapshot => {
        const transactionsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setTransactions(transactionsData);
      });

    return () => unsubscribe();
  }, []);

  const handleDelete = (id) => {
    Alert.alert(
      t('transactions.delete'),
      t('transactions.deleteConfirmation'),
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: () => firestore.collection('transactions').doc(id).delete(),
        },
      ],
      { cancelable: false }
    );
  };

  const renderItem = ({ item }) => (
    <View style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: '#ccc' }}>
      <Text>{item.category}: {item.amount}</Text>
      <Text>{item.note}</Text>
      <Button
        title={t('transactions.editTransaction')}
        onPress={() => navigation.navigate('AddEditTransaction', { transaction: item })}
      />
      <Button
        title={t('transactions.delete')}
        onPress={() => handleDelete(item.id)}
      />
    </View>
  );

  return (
    <FlatList
      data={transactions}
      renderItem={renderItem}
      keyExtractor={item => item.id}
    />
  );
};

export default TransactionsListScreen;
