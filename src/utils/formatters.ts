/**
 * Formatting utility functions
 */

import { useCurrency } from '../context/CurrencyContext';

// Hook version that uses currency from context
export const useFormatCurrency = () => {
  const { currencySymbol } = useCurrency();
  
  return (amount: number | null | undefined): string => {
    try {
      if (amount === null || amount === undefined) {
        return `${currencySymbol}0.00`;
      }

      const numAmount = typeof amount === 'number' ? amount : parseFloat(String(amount));
      
      if (isNaN(numAmount) || !isFinite(numAmount)) {
        return `${currencySymbol}0.00`;
      }

      return `${currencySymbol}${numAmount.toFixed(2)}`;
    } catch (error) {
      console.log('Error formatting currency:', error);
      return `${currencySymbol}0.00`;
    }
  };
};

// Direct function version (for use outside components or with explicit currency)
export const formatCurrency = (amount: number | null | undefined, currency: string = '₹'): string => {
  try {
    if (amount === null || amount === undefined) {
      return `${currency}0.00`;
    }

    const numAmount = typeof amount === 'number' ? amount : parseFloat(String(amount));
    
    if (isNaN(numAmount) || !isFinite(numAmount)) {
      return `${currency}0.00`;
    }

    return `${currency}${numAmount.toFixed(2)}`;
  } catch (error) {
    console.log('Error formatting currency:', error);
    return `${currency}0.00`;
  }
};

/**
 * Converts various date formats to a Date object
 */
const toDate = (date: string | Date | any): Date => {
  // If it's already a Date object
  if (date instanceof Date) {
    return date;
  }

  // If it's a Firestore timestamp object
  if (date && typeof date === 'object' && date.toDate && typeof date.toDate === 'function') {
    return date.toDate();
  }

  // If it's a Firestore timestamp with seconds/nanoseconds
  if (date && typeof date === 'object' && date.seconds) {
    return new Date(date.seconds * 1000 + (date.nanoseconds || 0) / 1000000);
  }

  // If it's a string, try to parse it
  if (typeof date === 'string') {
    const parsed = new Date(date);
    if (!isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  // If it's a number (timestamp)
  if (typeof date === 'number') {
    return new Date(date);
  }

  // Fallback to current date if invalid
  return new Date();
};

export const formatDate = (date: string | Date | any): string => {
  try {
    const dateObj = toDate(date);
    
    // Check if dateObj is valid
    if (!(dateObj instanceof Date) || isNaN(dateObj.getTime())) {
      return 'Invalid Date';
    }

    return dateObj.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    console.log('Error formatting date:', error, date);
    return 'Invalid Date';
  }
};

export const formatDateTime = (date: string | Date | any): string => {
  try {
    const dateObj = toDate(date);
    
    // Check if dateObj is valid
    if (!(dateObj instanceof Date) || isNaN(dateObj.getTime())) {
      return 'Invalid Date';
    }

    return dateObj.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    console.log('Error formatting date time:', error, date);
    return 'Invalid Date';
  }
};

