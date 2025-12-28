/**
 * Firebase configuration
 * 
 * SECURITY: Credentials are loaded from environment variables
 * See src/config/env.ts for configuration
 */

import { ENV } from './env';

// Use environment variable for Google Web Client ID
// Fallback to empty string if not set (will need to be configured)
export const GOOGLE_WEB_CLIENT_ID = ENV.GOOGLE_WEB_CLIENT_ID || '';

// Validate configuration on import
if (!GOOGLE_WEB_CLIENT_ID) {
  console.warn(
    '⚠️ GOOGLE_WEB_CLIENT_ID is not set. ' +
    'Please configure it in .env file or environment variables. ' +
    'See .env.example for reference.'
  );
}

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  TRANSACTIONS: 'transactions',
  CATEGORIES: 'categories',
} as const;

