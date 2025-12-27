/**
 * Utility to get category emoji from category name
 */

// Default emoji mapping for categories
const DEFAULT_EMOJI_MAP: Record<string, string> = {
  'Food': '🍔',
  'Transport': '🚗',
  'Shopping': '🛍️',
  'Bills': '💳',
  'Entertainment': '🎬',
  'Health': '🏥',
  'Education': '📚',
  'Salary': '💰',
  'Rent': '🏠',
  'Other': '📦',
};

/**
 * Get emoji for a category name
 * This function can be used with useUserCategories hook to get the actual emoji from Firestore
 */
export const getCategoryEmoji = (categoryName: string, categories?: Array<{ name: string; emoji?: string }>): string => {
  if (!categoryName) return '📦';
  
  // First try to find emoji from provided categories
  if (categories && Array.isArray(categories)) {
    const category = categories.find(
      (cat) => cat.name.toLowerCase() === categoryName.toLowerCase()
    );
    if (category?.emoji) {
      return category.emoji;
    }
  }
  
  // Fallback to default emoji map
  const normalizedName = categoryName.trim();
  return DEFAULT_EMOJI_MAP[normalizedName] || '📦';
};

