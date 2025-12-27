/**
 * Transaction service
 */

import { firestore, auth, FieldValue } from './firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';
import type { Transaction } from '../types';

export const createTransaction = async (transactionData: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<void> => {
  if (!auth.currentUser) {
    throw new Error('User must be authenticated');
  }

  const data = {
    ...transactionData,
    userId: auth.currentUser.uid,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS).add(data);
};

export const updateTransaction = async (transactionId: string, transactionData: Partial<Transaction>): Promise<void> => {
  if (!auth.currentUser) {
    throw new Error('User must be authenticated');
  }

  const data = {
    ...transactionData,
    userId: auth.currentUser.uid, // Ensure userId is included for Firestore rules
    updatedAt: FieldValue.serverTimestamp(),
  };

  await firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS).doc(transactionId).update(data);
};

export const deleteTransaction = async (transactionId: string): Promise<void> => {
  if (!auth.currentUser) {
    throw new Error('User must be authenticated');
  }

  await firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS).doc(transactionId).delete();
};

