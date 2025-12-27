/**
 * Custom hook for getting categories from Firestore
 * Returns category names as strings for backward compatibility
 * Sorted by usage count (most used first), then alphabetically
 */

import { useMemo } from 'react';
import { useUserCategories } from './useUserCategories';
import { useTransactions } from './useTransactions';

export const useCategories = () => {
  const { categories: userCategories, loading: categoriesLoading } = useUserCategories();
  const { transactions, loading: transactionsLoading } = useTransactions();

  const categories = useMemo(() => {
    try {
      // Calculate usage count for each category
      const categoryUsageCount = new Map<string, number>();
      
      if (Array.isArray(transactions)) {
        transactions.forEach((tx) => {
          if (tx?.category && typeof tx.category === 'string') {
            const categoryName = tx.category.trim();
            if (categoryName) {
              categoryUsageCount.set(
                categoryName.toLowerCase(),
                (categoryUsageCount.get(categoryName.toLowerCase()) || 0) + 1
              );
            }
          }
        });
      }

      // Create array with categories and their usage counts
      const categoriesWithCounts = userCategories.map((cat) => ({
        name: cat.name,
        usageCount: categoryUsageCount.get(cat.name.toLowerCase()) || 0,
      }));

      // Sort by usage count (descending), then by name (ascending)
      categoriesWithCounts.sort((a, b) => {
        if (b.usageCount !== a.usageCount) {
          return b.usageCount - a.usageCount; // Most used first
        }
        return a.name.localeCompare(b.name); // Alphabetical for ties
      });

      // Extract just the category names
      return categoriesWithCounts.map((cat) => cat.name);
    } catch (error) {
      console.log('Error getting categories:', error);
      return [];
    }
  }, [userCategories, transactions]);

  return { categories, loading: categoriesLoading || transactionsLoading };
};

