/**
 * Validation utility functions
 */

export const validateAmount = (amount: string): boolean => {
  const numAmount = parseFloat(amount);
  return !isNaN(numAmount) && numAmount > 0;
};

export const validateTransaction = (transaction: {
  amount: string;
  category: string;
  type: string;
}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!validateAmount(transaction.amount)) {
    errors.push('Amount must be a positive number');
  }

  if (!transaction.category || transaction.category.trim() === '') {
    errors.push('Category is required');
  }

  if (!transaction.type || !['income', 'expense'].includes(transaction.type)) {
    errors.push('Transaction type must be income or expense');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

