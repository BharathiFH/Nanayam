/**
 * Custom hook for getting unique categories from transactions
 */

import { useMemo } from 'react';
import { useTransactions } from './useTransactions';

export const useCategories = () => {
  const { transactions } = useTransactions();

  const categories = useMemo(() => {
    const uniqueCategories = new Set<string>();
    
    transactions.forEach((transaction) => {
      if (transaction.category && transaction.category.trim()) {
        uniqueCategories.add(transaction.category.trim());
      }
    });

    // Convert to array and sort alphabetically
    return Array.from(uniqueCategories).sort();
  }, [transactions]);

  return { categories };
};

