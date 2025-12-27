
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Button, Alert, Linking } from 'react-native';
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

    // Try query with orderBy first (requires index)
    // If it fails, fallback to query without orderBy (no index needed)
    let unsubscribe: (() => void) | null = null;
    let hasIndexError = false;

    const tryQueryWithOrderBy = () => {
      if (!auth.currentUser) return;
      unsubscribe = (firestore as any)
        .collection('transactions')
        .where('userId', '==', auth.currentUser.uid)
        .orderBy('date', 'desc')
        .onSnapshot(
          (snapshot: any) => {
            if (!snapshot || !snapshot.docs) {
              console.warn('⚠️ Invalid snapshot received');
              setTransactions([]);
              return;
            }
            const transactionsData = snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
            // Sort by date in memory as fallback
            transactionsData.sort((a: any, b: any) => {
              const dateA = a.date ? new Date(a.date).getTime() : 0;
              const dateB = b.date ? new Date(b.date).getTime() : 0;
              return dateB - dateA; // Descending order
            });
            setTransactions(transactionsData);
            hasIndexError = false;
          },
          (error: any) => {
            // If index error and we haven't tried fallback yet, use fallback query
            if (error?.code === 'firestore/failed-precondition' && error?.message?.includes('index') && !hasIndexError) {
              console.warn('⚠️ Index not available, using fallback query (no sorting)');
              hasIndexError = true;
              tryQueryWithoutOrderBy();
            } else {
              console.error('❌ Firestore snapshot error:', error);
              setTransactions([]);
            }
          }
        );
    };

    // Fallback query without orderBy (doesn't require index)
    const tryQueryWithoutOrderBy = () => {
      if (!auth.currentUser) return;
      if (unsubscribe) {
        unsubscribe();
      }
      unsubscribe = (firestore as any)
        .collection('transactions')
        .where('userId', '==', auth.currentUser.uid)
        .onSnapshot(
          (snapshot: any) => {
            if (!snapshot || !snapshot.docs) {
              console.warn('⚠️ Invalid snapshot received');
              setTransactions([]);
              return;
            }
            const transactionsData = snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
            // Sort by date in memory (newest first)
            transactionsData.sort((a: any, b: any) => {
              const dateA = a.date ? new Date(a.date).getTime() : 0;
              const dateB = b.date ? new Date(b.date).getTime() : 0;
              return dateB - dateA; // Descending order
            });
            setTransactions(transactionsData);
          },
          (error: any) => {
            console.error('❌ Firestore snapshot error:', error);
            setTransactions([]);
          }
        );
    };

    // Try with orderBy first
    tryQueryWithOrderBy();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const handleDelete = (id: string) => {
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
          onPress: () => (firestore as any).collection('transactions').doc(id).delete(),
        },
      ],
      { cancelable: false }
    );
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: '#ccc' }}>
      <Text>{item.category}: {item.amount}</Text>
      <Text>{item.note}</Text>
      <Button
        title={t('transactions.editTransaction')}
        onPress={() => (navigation as any).navigate('AddEditTransaction', { transaction: item })}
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
