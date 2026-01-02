/**
 * Web shim for @react-native-async-storage/async-storage
 * Uses localStorage for web compatibility
 */

const AsyncStorage = {
  /**
   * Get an item from storage
   * @param {string} key - The key to retrieve
   * @returns {Promise<string | null>} The stored value or null
   */
  getItem: async key => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('AsyncStorage.getItem: localStorage not available');
        return null;
      }
      const value = window.localStorage.getItem(key);
      return value;
    } catch (error) {
      console.error('AsyncStorage.getItem error:', error);
      return null;
    }
  },

  /**
   * Set an item in storage
   * @param {string} key - The key to store
   * @param {string} value - The value to store
   * @returns {Promise<void>}
   */
  setItem: async (key, value) => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('AsyncStorage.setItem: localStorage not available');
        return;
      }
      window.localStorage.setItem(key, value);
    } catch (error) {
      console.error('AsyncStorage.setItem error:', error);
      throw error;
    }
  },

  /**
   * Remove an item from storage
   * @param {string} key - The key to remove
   * @returns {Promise<void>}
   */
  removeItem: async key => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('AsyncStorage.removeItem: localStorage not available');
        return;
      }
      window.localStorage.removeItem(key);
    } catch (error) {
      console.error('AsyncStorage.removeItem error:', error);
      throw error;
    }
  },

  /**
   * Clear all items from storage
   * @returns {Promise<void>}
   */
  clear: async () => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('AsyncStorage.clear: localStorage not available');
        return;
      }
      window.localStorage.clear();
    } catch (error) {
      console.error('AsyncStorage.clear error:', error);
      throw error;
    }
  },

  /**
   * Get all keys from storage
   * @returns {Promise<string[]>} Array of keys
   */
  getAllKeys: async () => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('AsyncStorage.getAllKeys: localStorage not available');
        return [];
      }
      return Object.keys(window.localStorage);
    } catch (error) {
      console.error('AsyncStorage.getAllKeys error:', error);
      return [];
    }
  },

  /**
   * Get multiple items from storage
   * @param {string[]} keys - Array of keys to retrieve
   * @returns {Promise<[string, string | null][]>} Array of [key, value] pairs
   */
  multiGet: async keys => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('AsyncStorage.multiGet: localStorage not available');
        return keys.map(key => [key, null]);
      }
      return keys.map(key => [key, window.localStorage.getItem(key)]);
    } catch (error) {
      console.error('AsyncStorage.multiGet error:', error);
      return keys.map(key => [key, null]);
    }
  },

  /**
   * Set multiple items in storage
   * @param {[string, string][]} keyValuePairs - Array of [key, value] pairs
   * @returns {Promise<void>}
   */
  multiSet: async keyValuePairs => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('AsyncStorage.multiSet: localStorage not available');
        return;
      }
      keyValuePairs.forEach(([key, value]) => {
        window.localStorage.setItem(key, value);
      });
    } catch (error) {
      console.error('AsyncStorage.multiSet error:', error);
      throw error;
    }
  },

  /**
   * Remove multiple items from storage
   * @param {string[]} keys - Array of keys to remove
   * @returns {Promise<void>}
   */
  multiRemove: async keys => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('AsyncStorage.multiRemove: localStorage not available');
        return;
      }
      keys.forEach(key => {
        window.localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('AsyncStorage.multiRemove error:', error);
      throw error;
    }
  },
};

export default AsyncStorage;
