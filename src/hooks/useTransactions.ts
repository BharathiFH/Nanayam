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
          (snapshot) => {
            if (!snapshot || !snapshot.docs) {
              setTransactions([]);
              setLoading(false);
              return;
            }
            
            const transactionsData = snapshot.docs.map((doc) => ({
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
            if (
              err?.code === 'firestore/failed-precondition' &&
              err?.message?.includes('index') &&
              !hasIndexError
            ) {
              hasIndexError = true;
              tryQueryWithoutOrderBy();
            } else {
              setError(err);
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
          (snapshot) => {
            if (!snapshot || !snapshot.docs) {
              setTransactions([]);
              setLoading(false);
              return;
            }
            
            const transactionsData = snapshot.docs.map((doc) => ({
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
          (err) => {
            setError(err);
            setLoading(false);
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

