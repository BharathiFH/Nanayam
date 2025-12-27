/**
 * Formatting utility functions
 */

export const formatCurrency = (amount: number, currency: string = '₹'): string => {
  return `${currency}${amount.toFixed(2)}`;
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
    console.error('Error formatting date:', error, date);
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
    console.error('Error formatting date time:', error, date);
    return 'Invalid Date';
  }
};

