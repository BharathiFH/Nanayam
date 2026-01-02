/**
 * Custom hook for managing transactions
 */

import { useState, useEffect } from 'react';
import { firestore, auth } from '../services/firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';
import type { Transaction } from '../types';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    let unsubscribe: (() => void) | null = null;
    let hasIndexError = false;

    const tryQueryWithOrderBy = () => {
      if (!auth.currentUser) return;
      
      unsubscribe = firestore
        .collection(FIRESTORE_COLLECTIONS.TRANSACTIONS)
        .where('userId', '==', auth.currentUser.uid)
        .orderBy('date', 'desc')
        .onSnapshot(
          (snapshot: any) => {
            if (!snapshot || !snapshot.docs) {
              setTransactions([]);
              setLoading(false);
              return;
            }
            
            const transactionsData = snapshot.docs.map((doc: any) => ({
              id: doc.id,
              ...doc.data(),
            })) as Transaction[];
            
            // Sort by date in memory as fallback
            transactionsData.sort((a, b) => {
              const dateA = a.date ? new Date(a.date).getTime() : 0;
              const dateB = b.date ? new Date(b.date).getTime() : 0;
              return dateB - dateA;
            });
            
            setTransactions(transactionsData);
            setLoading(false);
            setError(null);
            hasIndexError = false;
          },
          (err: any) => {
            try {
              // Check for index error - Firebase Web SDK uses 'failed-precondition' code
              const isIndexError = 
                (err?.code === 'failed-precondition' || err?.code === 'firestore/failed-precondition') &&
                (err?.message?.includes('index') || err?.message?.includes('requires an index')) &&
                !hasIndexError;
              
              if (isIndexError) {
                hasIndexError = true;
                console.log('⚠️ Firestore index required. Using fallback query (will sort in memory).');
                console.log('📝 To create the index, visit:', err?.message?.match(/https:\/\/[^\s]+/)?.[0] || 'Firebase Console → Firestore → Indexes');
                tryQueryWithoutOrderBy();
              } else {
                console.log('Firestore query error:', err);
                setError(err instanceof Error ? err : new Error(String(err)));
                setLoading(false);
              }
            } catch (error) {
              console.log('Error handling Firestore query error:', error);
              setError(error instanceof Error ? error : new Error('Unknown error'));
              setLoading(false);
            }
          }
        );
    };

    const tryQueryWithoutOrderBy = () => {
      if (!auth.currentUser) return;
      if (unsubscribe) {
        unsubscribe();
      }
      
      unsubscribe = firestore
        .collection(FIRESTORE_COLLECTIONS.TRANSACTIONS)
        .where('userId', '==', auth.currentUser.uid)
        .onSnapshot(
          (snapshot: any) => {
            if (!snapshot || !snapshot.docs) {
              setTransactions([]);
              setLoading(false);
              return;
            }
            
            const transactionsData = snapshot.docs.map((doc: any) => ({
              id: doc.id,
              ...doc.data(),
            })) as Transaction[];
            
            // Sort by date in memory
            transactionsData.sort((a, b) => {
              const dateA = a.date ? new Date(a.date).getTime() : 0;
              const dateB = b.date ? new Date(b.date).getTime() : 0;
              return dateB - dateA;
            });
            
            setTransactions(transactionsData);
            setLoading(false);
            setError(null);
          },
          (err: any) => {
            try {
              console.log('Firestore query error (without orderBy):', err);
              setError(err instanceof Error ? err : new Error(String(err)));
              setLoading(false);
            } catch (error) {
              console.log('Error handling Firestore query error:', error);
              setError(error instanceof Error ? error : new Error('Unknown error'));
              setLoading(false);
            }
          }
        );
    };

    tryQueryWithOrderBy();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return { transactions, loading, error };
};

