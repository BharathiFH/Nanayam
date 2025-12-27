/**
 * Custom hook for calculating transaction statistics
 */

import { useMemo } from 'react';
import { useTransactions } from './useTransactions';

export const useTransactionStats = () => {
  const { transactions } = useTransactions();

  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((transaction) => {
      if (transaction.type === 'income') {
        totalIncome += transaction.amount || 0;
      } else {
        totalExpense += transaction.amount || 0;
      }
    });

    const balance = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      balance,
      transactionCount: transactions.length,
    };
  }, [transactions]);

  return stats;
};

