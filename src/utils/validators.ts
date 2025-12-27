/**
 * Validation utility functions
 */

export const validateAmount = (amount: string | number | null | undefined): boolean => {
  try {
    if (amount === null || amount === undefined) {
      return false;
    }

    const numAmount = typeof amount === 'number' ? amount : parseFloat(String(amount));
    
    if (isNaN(numAmount)) {
      return false;
    }

    if (numAmount <= 0) {
      return false;
    }

    if (!isFinite(numAmount)) {
      return false;
    }

    return true;
  } catch (error) {
    console.log('Error validating amount:', error);
    return false;
  }
};

export const validateCategory = (category: string | null | undefined): boolean => {
  try {
    if (!category || typeof category !== 'string') {
      return false;
    }

    const trimmed = category.trim();
    if (trimmed === '') {
      return false;
    }

    // Limit category length to prevent issues
    if (trimmed.length > 100) {
      return false;
    }

    return true;
  } catch (error) {
    console.log('Error validating category:', error);
    return false;
  }
};

export const validateTransaction = (transaction: {
  amount?: string | number | null | undefined;
  category?: string | null | undefined;
  type?: string | null | undefined;
}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  try {
    if (!validateAmount(transaction.amount)) {
      errors.push('Amount must be a positive number');
    }

    if (!validateCategory(transaction.category)) {
      errors.push('Category is required and must be a valid string');
    }

    if (!transaction.type || typeof transaction.type !== 'string' || !['income', 'expense'].includes(transaction.type)) {
      errors.push('Transaction type must be income or expense');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  } catch (error) {
    console.log('Error validating transaction:', error);
    return {
      isValid: false,
      errors: ['Invalid transaction data'],
    };
  }
};

