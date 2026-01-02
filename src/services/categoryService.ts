/**
 * Category service
 */

import { firestore, auth, FieldValue } from './firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';

export interface Category {
  id?: string;
  name: string;
  emoji?: string;
  userId: string;
  isDefault: boolean;
  createdAt?: any;
  updatedAt?: any;
}

// Default categories with emojis
const DEFAULT_CATEGORIES = [
  { name: 'Food', emoji: '🍔' },
  { name: 'Transport', emoji: '🚗' },
  { name: 'Shopping', emoji: '🛍️' },
  { name: 'Bills', emoji: '💳' },
  { name: 'Entertainment', emoji: '🎬' },
  { name: 'Health', emoji: '🏥' },
  { name: 'Education', emoji: '📚' },
  { name: 'Salary', emoji: '💰' },
  { name: 'Rent', emoji: '🏠' },
  { name: 'Other', emoji: '📦' },
];

/**
 * Initialize default categories for a user
 */
export const initializeDefaultCategories = async (): Promise<void> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    const userId = auth.currentUser.uid;
    const categoriesRef = firestore.collection(
      FIRESTORE_COLLECTIONS.CATEGORIES,
    );

    // Check if user already has categories
    const existingCategories = await categoriesRef
      .where('userId', '==', userId)
      .get();

    if (!existingCategories.empty) {
      return; // User already has categories
    }

    // Create default categories
    const batch = firestore.batch();
    const timestamp = FieldValue?.serverTimestamp
      ? FieldValue.serverTimestamp()
      : new Date().toISOString();

    DEFAULT_CATEGORIES.forEach(category => {
      const categoryRef = categoriesRef.doc();
      batch.set(categoryRef, {
        name: category.name,
        emoji: category.emoji,
        userId: userId,
        isDefault: true,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    });

    await batch.commit();
  } catch (error) {
    console.log('Error initializing default categories:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to initialize default categories');
  }
};

/**
 * Get all categories for the current user
 */
export const getUserCategories = async (): Promise<Category[]> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    const userId = auth.currentUser.uid;

    // Try to get categories with ordering, fallback to simple query if index doesn't exist
    let snapshot;
    try {
      snapshot = await firestore
        .collection(FIRESTORE_COLLECTIONS.CATEGORIES)
        .where('userId', '==', userId)
        .orderBy('isDefault', 'desc')
        .orderBy('name', 'asc')
        .get();
    } catch (error: any) {
      // If index doesn't exist, use simple query and sort in memory
      const isIndexError =
        (error?.code === 'failed-precondition' ||
          error?.code === 'firestore/failed-precondition') &&
        (error?.message?.includes('index') ||
          error?.message?.includes('requires an index'));

      if (isIndexError) {
        console.log(
          '⚠️ Firestore index required for categories. Using fallback query (will sort in memory).',
        );
        console.log(
          '📝 To create the index, visit:',
          error?.message?.match(/https:\/\/[^\s]+/)?.[0] ||
            'Firebase Console → Firestore → Indexes',
        );
      } else {
        console.log('Category query error:', error);
      }

      snapshot = await firestore
        .collection(FIRESTORE_COLLECTIONS.CATEGORIES)
        .where('userId', '==', userId)
        .get();
    }

    if (snapshot.empty) {
      // Initialize default categories if none exist
      await initializeDefaultCategories();
      // Recursive call after initialization (with a limit to prevent infinite loop)
      const retrySnapshot = await firestore
        .collection(FIRESTORE_COLLECTIONS.CATEGORIES)
        .where('userId', '==', userId)
        .get();

      if (retrySnapshot.empty) {
        return []; // Return empty if initialization failed
      }

      const categories = retrySnapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data(),
      })) as Category[];

      // Sort in memory: default first, then by name
      return categories.sort((a, b) => {
        if (a.isDefault !== b.isDefault) {
          return b.isDefault ? 1 : -1; // Default categories first
        }
        return a.name.localeCompare(b.name);
      });
    }

    const categories = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    })) as Category[];

    // Sort in memory to ensure correct order even if query didn't order properly
    return categories.sort((a, b) => {
      if (a.isDefault !== b.isDefault) {
        return b.isDefault ? 1 : -1; // Default categories first
      }
      return a.name.localeCompare(b.name);
    });
  } catch (error) {
    console.log('Error getting user categories:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to get user categories');
  }
};

/**
 * Create a new category
 */
export const createCategory = async (
  name: string,
  emoji?: string,
): Promise<Category> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    if (!name || typeof name !== 'string' || name.trim() === '') {
      throw new Error('Category name is required');
    }

    const userId = auth.currentUser.uid;
    const categoryName = name.trim();

    // Check if category already exists (case-insensitive)
    const existingCategories = await firestore
      .collection(FIRESTORE_COLLECTIONS.CATEGORIES)
      .where('userId', '==', userId)
      .get();

    const categoryExists = existingCategories.docs.some(
      (doc: any) =>
        doc.data().name.toLowerCase() === categoryName.toLowerCase(),
    );

    if (categoryExists) {
      throw new Error('Category with this name already exists');
    }

    const timestamp = FieldValue?.serverTimestamp
      ? FieldValue.serverTimestamp()
      : new Date().toISOString();
    const categoryRef = firestore
      .collection(FIRESTORE_COLLECTIONS.CATEGORIES)
      .doc();

    const categoryData: Omit<Category, 'id'> = {
      name: categoryName,
      emoji: emoji || '📦', // Default emoji if not provided
      userId: userId,
      isDefault: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await categoryRef.set(categoryData);

    return {
      id: categoryRef.id,
      ...categoryData,
    };
  } catch (error) {
    console.log('Error creating category:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to create category');
  }
};

/**
 * Update category name and/or emoji
 */
export const updateCategory = async (
  categoryId: string,
  newName: string,
  newEmoji?: string,
): Promise<void> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    if (
      !categoryId ||
      typeof categoryId !== 'string' ||
      categoryId.trim() === ''
    ) {
      throw new Error('Invalid category ID');
    }

    if (!newName || typeof newName !== 'string' || newName.trim() === '') {
      throw new Error('Category name is required');
    }

    const userId = auth.currentUser.uid;
    const categoryName = newName.trim();

    // Get the category to check ownership
    const categoryRef = firestore
      .collection(FIRESTORE_COLLECTIONS.CATEGORIES)
      .doc(categoryId);
    const categoryDoc = await categoryRef.get();

    if (!categoryDoc.exists) {
      throw new Error('Category not found');
    }

    const categoryData = categoryDoc.data();
    if (categoryData?.userId !== userId) {
      throw new Error('Unauthorized: Cannot update category');
    }

    // Check if new name already exists (case-insensitive, excluding current category)
    const existingCategories = await firestore
      .collection(FIRESTORE_COLLECTIONS.CATEGORIES)
      .where('userId', '==', userId)
      .get();

    const categoryExists = existingCategories.docs.some(
      (doc: any) =>
        doc.id !== categoryId &&
        doc.data().name.toLowerCase() === categoryName.toLowerCase(),
    );

    if (categoryExists) {
      throw new Error('Category with this name already exists');
    }

    const oldName = categoryData?.name || '';

    // Update category
    await categoryRef.update({
      name: categoryName,
      updatedAt: FieldValue?.serverTimestamp
        ? FieldValue.serverTimestamp()
        : new Date().toISOString(),
    });

    // Update all transactions with the old category name
    if (oldName !== categoryName) {
      // Get all transactions with the old category
      const transactionsRef = firestore.collection(
        FIRESTORE_COLLECTIONS.TRANSACTIONS,
      );
      const query = transactionsRef
        .where('userId', '==', userId)
        .where('category', '==', oldName);

      const snapshot = await query.get();

      if (!snapshot.empty) {
        // Batch update all transactions
        const batch = firestore.batch();
        snapshot.forEach((doc: any) => {
          batch.update(doc.ref, {
            category: categoryName,
            updatedAt: FieldValue?.serverTimestamp
              ? FieldValue.serverTimestamp()
              : new Date().toISOString(),
          });
        });
        await batch.commit();
      }
    }
  } catch (error) {
    console.log('Error updating category:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to update category');
  }
};

/**
 * Delete a category (only non-default categories can be deleted)
 */
export const deleteCategory = async (categoryId: string): Promise<void> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || !firestore.collection) {
      throw new Error('Firestore is not available');
    }

    if (
      !categoryId ||
      typeof categoryId !== 'string' ||
      categoryId.trim() === ''
    ) {
      throw new Error('Invalid category ID');
    }

    const userId = auth.currentUser.uid;

    // Get the category to check ownership and if it's default
    const categoryRef = firestore
      .collection(FIRESTORE_COLLECTIONS.CATEGORIES)
      .doc(categoryId);
    const categoryDoc = await categoryRef.get();

    if (!categoryDoc.exists) {
      throw new Error('Category not found');
    }

    const categoryData = categoryDoc.data();
    if (categoryData?.userId !== userId) {
      throw new Error('Unauthorized: Cannot delete category');
    }

    if (categoryData?.isDefault === true) {
      throw new Error('Cannot delete default categories');
    }

    // Check if category is used in transactions
    const transactionsRef = firestore.collection(
      FIRESTORE_COLLECTIONS.TRANSACTIONS,
    );
    const transactionsWithCategory = await transactionsRef
      .where('userId', '==', userId)
      .where('category', '==', categoryData?.name || '')
      .limit(1)
      .get();

    if (!transactionsWithCategory.empty) {
      throw new Error('Cannot delete category that is used in transactions');
    }

    await categoryRef.delete();
  } catch (error) {
    console.log('Error deleting category:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to delete category');
  }
};
