/**
 * Transaction service
 */

import { firestore, auth, FieldValue } from './firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';
import type { Transaction } from '../types';

export const createTransaction = async (transactionData: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<void> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    if (!transactionData || typeof transactionData !== 'object') {
      throw new Error('Invalid transaction data');
    }

    // Validate required fields
    if (!transactionData.type || !['income', 'expense'].includes(transactionData.type)) {
      throw new Error('Transaction type must be income or expense');
    }

    if (typeof transactionData.amount !== 'number' || isNaN(transactionData.amount) || transactionData.amount <= 0) {
      throw new Error('Amount must be a positive number');
    }

    if (!transactionData.category || typeof transactionData.category !== 'string' || transactionData.category.trim() === '') {
      throw new Error('Category is required');
    }

    const data = {
      ...transactionData,
      category: String(transactionData.category).trim(),
      note: transactionData.note ? String(transactionData.note).trim() : '',
      userId: auth.currentUser.uid,
      createdAt: FieldValue?.serverTimestamp ? FieldValue.serverTimestamp() : new Date().toISOString(),
      updatedAt: FieldValue?.serverTimestamp ? FieldValue.serverTimestamp() : new Date().toISOString(),
    };

    await firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS).add(data);
  } catch (error) {
    console.log('Create transaction error:', error);
    throw error instanceof Error ? error : new Error('Failed to create transaction');
  }
};

export const updateTransaction = async (transactionId: string, transactionData: Partial<Transaction>): Promise<void> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    if (!transactionId || typeof transactionId !== 'string' || transactionId.trim() === '') {
      throw new Error('Invalid transaction ID');
    }

    if (!transactionData || typeof transactionData !== 'object') {
      throw new Error('Invalid transaction data');
    }

    // Validate amount if provided
    if (transactionData.amount !== undefined) {
      if (typeof transactionData.amount !== 'number' || isNaN(transactionData.amount) || transactionData.amount <= 0) {
        throw new Error('Amount must be a positive number');
      }
    }

    // Validate type if provided
    if (transactionData.type !== undefined && !['income', 'expense'].includes(transactionData.type)) {
      throw new Error('Transaction type must be income or expense');
    }

    // Validate category if provided
    if (transactionData.category !== undefined) {
      if (typeof transactionData.category !== 'string' || transactionData.category.trim() === '') {
        throw new Error('Category cannot be empty');
      }
    }

    const data: any = {
      ...transactionData,
      userId: auth.currentUser.uid, // Ensure userId is included for Firestore rules
      updatedAt: FieldValue?.serverTimestamp ? FieldValue.serverTimestamp() : new Date().toISOString(),
    };

    // Clean up data
    if (data.category) {
      data.category = String(data.category).trim();
    }
    if (data.note !== undefined) {
      data.note = data.note ? String(data.note).trim() : '';
    }

    await firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS).doc(transactionId).update(data);
  } catch (error) {
    console.log('Update transaction error:', error);
    throw error instanceof Error ? error : new Error('Failed to update transaction');
  }
};

export const deleteTransaction = async (transactionId: string): Promise<void> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    if (!transactionId || typeof transactionId !== 'string' || transactionId.trim() === '') {
      throw new Error('Invalid transaction ID');
    }

    await firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS).doc(transactionId).delete();
  } catch (error) {
    console.log('Delete transaction error:', error);
    throw error instanceof Error ? error : new Error('Failed to delete transaction');
  }
};

