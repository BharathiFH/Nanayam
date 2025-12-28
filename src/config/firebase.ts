/**
 * Firebase configuration
 * 
 * SECURITY: Credentials are loaded from environment variables
 * See src/config/env.ts for configuration
 */

import { ENV } from './env';

// Use environment variable for Google Web Client ID
// The load-env.js script automatically extracts this from google-services.json
// if it's not set in .env or if the .env value doesn't match
export const GOOGLE_WEB_CLIENT_ID = ENV.GOOGLE_WEB_CLIENT_ID || '';

// Validate configuration on import
if (!GOOGLE_WEB_CLIENT_ID) {
  console.warn(
    '⚠️ GOOGLE_WEB_CLIENT_ID is not set. ' +
    'Please configure it in .env file or environment variables. ' +
    'See .env.example for reference. ' +
    'DEVELOPER_ERROR will occur if this is not configured correctly.'
  );
} else {
  console.log('✅ GOOGLE_WEB_CLIENT_ID is configured');
}

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  TRANSACTIONS: 'transactions',
  CATEGORIES: 'categories',
} as const;

