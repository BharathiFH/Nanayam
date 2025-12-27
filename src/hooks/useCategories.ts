/**
 * Custom hook for getting categories from Firestore
 * Returns category names as strings for backward compatibility
 */

import { useMemo } from 'react';
import { useUserCategories } from './useUserCategories';

export const useCategories = () => {
  const { categories: userCategories, loading } = useUserCategories();

  const categories = useMemo(() => {
    try {
      // Extract category names from user categories
      return userCategories.map((cat) => cat.name).sort();
    } catch (error) {
      console.log('Error getting categories:', error);
      return [];
    }
  }, [userCategories]);

  return { categories, loading };
};

