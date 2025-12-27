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

    const categoryName = String(transactionData.category).trim();

    // Ensure categories are initialized for the user
    try {
      const { initializeDefaultCategories, getUserCategories, createCategory } = await import('./categoryService');
      await initializeDefaultCategories();
      
      // Check if category exists, if not create it
      const userCategories = await getUserCategories();
      const categoryExists = userCategories.some(
        (cat) => cat.name.toLowerCase() === categoryName.toLowerCase()
      );

      if (!categoryExists) {
        await createCategory(categoryName);
      }
    } catch (categoryError) {
      console.log('Error managing category (non-blocking):', categoryError);
      // Continue with transaction creation even if category management fails
    }

    const data = {
      ...transactionData,
      category: categoryName,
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

    // Ensure category exists in Firestore if category is being updated
    if (transactionData.category) {
      const categoryName = String(transactionData.category).trim();
      try {
        const { initializeDefaultCategories, getUserCategories, createCategory } = await import('./categoryService');
        await initializeDefaultCategories();
        
        const userCategories = await getUserCategories();
        const categoryExists = userCategories.some(
          (cat) => cat.name.toLowerCase() === categoryName.toLowerCase()
        );

        if (!categoryExists) {
          await createCategory(categoryName);
        }
      } catch (categoryError) {
        console.log('Error managing category (non-blocking):', categoryError);
        // Continue with transaction update even if category management fails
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

/**
 * Update all transactions with a specific category to a new category name
 */
export const updateCategoryInAllTransactions = async (oldCategory: string, newCategory: string): Promise<number> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    if (!oldCategory || typeof oldCategory !== 'string' || oldCategory.trim() === '') {
      throw new Error('Invalid old category name');
    }

    if (!newCategory || typeof newCategory !== 'string' || newCategory.trim() === '') {
      throw new Error('Invalid new category name');
    }

    const oldCategoryTrimmed = oldCategory.trim();
    const newCategoryTrimmed = newCategory.trim();

    if (oldCategoryTrimmed === newCategoryTrimmed) {
      return 0; // No changes needed
    }

    // Get all transactions with the old category
    const transactionsRef = firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS);
    const query = transactionsRef.where('userId', '==', auth.currentUser.uid)
      .where('category', '==', oldCategoryTrimmed);

    const snapshot = await query.get();

    if (snapshot.empty) {
      return 0;
    }

    // Batch update all transactions
    const batch = firestore.batch();
    let updateCount = 0;

    snapshot.forEach((doc: any) => {
      batch.update(doc.ref, {
        category: newCategoryTrimmed,
        updatedAt: FieldValue?.serverTimestamp ? FieldValue.serverTimestamp() : new Date().toISOString(),
      });
      updateCount++;
    });

    await batch.commit();
    return updateCount;
  } catch (error) {
    console.log('Update category in transactions error:', error);
    throw error instanceof Error ? error : new Error('Failed to update category in transactions');
  }
};

