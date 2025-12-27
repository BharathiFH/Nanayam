/**
 * Custom hook for getting user categories from Firestore
 */

import { useState, useEffect } from 'react';
import { getUserCategories, initializeDefaultCategories } from '../services/categoryService';
import type { Category } from '../services/categoryService';

export const useUserCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        setLoading(true);
        setError(null);

        // Initialize default categories if needed
        await initializeDefaultCategories();
        
        // Get user categories
        const userCategories = await getUserCategories();

        if (isMounted) {
          setCategories(userCategories);
        }
      } catch (err) {
        console.log('Error loading categories:', err);
        if (isMounted) {
          setError(err instanceof Error ? err : new Error('Failed to load categories'));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const refreshCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const userCategories = await getUserCategories();
      setCategories(userCategories);
    } catch (err) {
      console.log('Error refreshing categories:', err);
      setError(err instanceof Error ? err : new Error('Failed to refresh categories'));
    } finally {
      setLoading(false);
    }
  };

  return { categories, loading, error, refreshCategories };
};

