/**
 * Web shim for Firebase Auth web module
 * Provides getReactNativePersistence which is not available on web
 * This is a React Native-only feature, so we provide a no-op implementation
 */

// Import all exports from the original module
import * as firebaseAuth from '@react-native-firebase/app/lib/internal/web/firebaseAuth';

// Re-export everything
export * from '@react-native-firebase/app/lib/internal/web/firebaseAuth';

// Provide a no-op implementation of getReactNativePersistence for web
// This function is only used in React Native, not on web
export const getReactNativePersistence = () => {
  // Return a no-op persistence object that matches the expected interface
  return {
    type: 'NOOP',
    _isAvailable: false,
    _delegate: null,
  };
};
