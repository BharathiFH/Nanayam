/**
 * Custom hook for calculating transaction statistics
 */

import { useMemo } from 'react';
import { useTransactions } from './useTransactions';

export const useTransactionStats = () => {
  const { transactions } = useTransactions();

  const stats = useMemo(() => {
    try {
      let totalIncome = 0;
      let totalExpense = 0;

      if (!Array.isArray(transactions)) {
        return {
          totalIncome: 0,
          totalExpense: 0,
          balance: 0,
          transactionCount: 0,
        };
      }

      transactions.forEach((transaction) => {
        try {
          const amount = typeof transaction?.amount === 'number' && !isNaN(transaction.amount)
            ? transaction.amount
            : 0;

          if (transaction?.type === 'income') {
            totalIncome += amount;
          } else if (transaction?.type === 'expense') {
            totalExpense += amount;
          }
        } catch (error) {
          console.log('Error processing transaction in stats:', error);
        }
      });

      const balance = totalIncome - totalExpense;

      return {
        totalIncome: isNaN(totalIncome) ? 0 : totalIncome,
        totalExpense: isNaN(totalExpense) ? 0 : totalExpense,
        balance: isNaN(balance) ? 0 : balance,
        transactionCount: transactions.length || 0,
      };
    } catch (error) {
      console.log('Error calculating transaction stats:', error);
      return {
        totalIncome: 0,
        totalExpense: 0,
        balance: 0,
        transactionCount: 0,
      };
    }
  }, [transactions]);

  return stats;
};

