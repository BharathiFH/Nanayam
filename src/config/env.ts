/**
 * Environment Configuration
 * Loads environment variables securely
 * 
 * For development: Create .env file in project root, then run: node scripts/load-env.js
 * For production: Use CI/CD environment variables or secure storage
 */

// Try to import auto-generated config (created by scripts/load-env.js)
let ENV_CONFIG: any = {};
try {
  // This file is generated from .env by scripts/load-env.js
  const generatedConfig = require('./env.config');
  ENV_CONFIG = generatedConfig.ENV_CONFIG || {};
} catch (error) {
  // Config file doesn't exist yet - user needs to run setup
  console.warn('⚠️  Environment config not found. Run: node scripts/load-env.js');
}

/**
 * Get environment variable with fallback
 * Priority:
 * 1. process.env (CI/CD or build-time injection)
 * 2. Generated config file (from .env)
 * 3. Default/empty value
 */
const getEnvVar = (key: string, defaultValue: string = ''): string => {
  // First try process.env (for CI/CD or build-time injection)
  try {
    // @ts-ignore - process may not be available in React Native
    if (typeof process !== 'undefined' && process?.env?.[key]) {
      // @ts-ignore
      return process.env[key];
    }
  } catch (e) {
    // process not available, continue
  }
  
  // Then try generated config (from .env file)
  if (ENV_CONFIG[key]) {
    return ENV_CONFIG[key];
  }
  
  return defaultValue;
};

/**
 * Environment configuration
 * 
 * IMPORTANT: 
 * - For local development: 
 *   1. Create .env file from .env.example
 *   2. Fill in your credentials
 *   3. Run: node scripts/load-env.js
 * - For production: Set via CI/CD environment variables
 * - Never commit actual credentials to Git
 */
export const ENV = {
  GOOGLE_WEB_CLIENT_ID: getEnvVar(
    'GOOGLE_WEB_CLIENT_ID',
    '397343025271-fpbf24sufg377dcf4ceh0terachg0tjj.apps.googleusercontent.com',
  ),
  FIREBASE_PROJECT_ID: getEnvVar('FIREBASE_PROJECT_ID', 'nanayam-a8f60'),
  FIREBASE_API_KEY: getEnvVar(
    'FIREBASE_API_KEY',
    'AIzaSyDovhuuzecmO6VEWg59Nc9O3RZurOQgy40',
  ),
  FIREBASE_APP_ID: getEnvVar(
    'FIREBASE_APP_ID',
    '1:349843237756:android:39159ed85ca2bef02dd2f9',
  ),
  ANDROID_PACKAGE_NAME: getEnvVar(
    'ANDROID_PACKAGE_NAME',
    'com.nocturnall.nanayam',
  ),
  APK_DOWNLOAD_LINK: getEnvVar(
    'APK_DOWNLOAD_LINK',
    'https://play.google.com/store/apps/details?id=com.nocturnall.nanayam',
  ),
} as const;

/**
 * Validate that required environment variables are set
 * Call this during app initialization
 */
export const validateEnv = (): { isValid: boolean; missing: string[] } => {
  const required = ['GOOGLE_WEB_CLIENT_ID'];
  const missing: string[] = [];
  
  required.forEach((key) => {
    if (!ENV[key as keyof typeof ENV] || ENV[key as keyof typeof ENV] === '') {
      missing.push(key);
    }
  });
  
  return {
    isValid: missing.length === 0,
    missing,
  };
};

