/**
 * Custom hook for getting unique categories from transactions
 */

import { useMemo } from 'react';
import { useTransactions } from './useTransactions';

export const useCategories = () => {
  const { transactions } = useTransactions();

  const categories = useMemo(() => {
    try {
      const uniqueCategories = new Set<string>();
      
      if (!Array.isArray(transactions)) {
        return [];
      }

      transactions.forEach((transaction) => {
        try {
          if (transaction?.category && typeof transaction.category === 'string' && transaction.category.trim()) {
            uniqueCategories.add(transaction.category.trim());
          }
        } catch (error) {
          console.log('Error processing category:', error);
        }
      });

      // Convert to array and sort alphabetically
      return Array.from(uniqueCategories).sort();
    } catch (error) {
      console.log('Error getting categories:', error);
      return [];
    }
  }, [transactions]);

  return { categories };
};

