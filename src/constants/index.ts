/**
 * App-wide constants
 */

export const COLORS = {
  primary: '#3820b4',
  secondary: '#ff9f1e',
  error: '#F44336',
  warning: '#FF9800',
  info: '#2196F3',
  success: '#4CAF50',
  background: '#ffffff',
  surface: '#FFFFFF',
  text: '#333333',
  textSecondary: '#666666',
  border: '#CCCCCC',
  income: '#4CAF50',
  expense: '#F44336',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
} as const;

export const TRANSACTION_TYPES = {
  INCOME: 'income' as const,
  EXPENSE: 'expense' as const,
} as const;

export const EXPORT_FORMATS = {
  XLSX: 'xlsx' as const,
  CSV: 'csv' as const,
} as const;

export const SUPPORTED_LANGUAGES = {
  EN: 'en',
  TA: 'ta',
  HI: 'hi',
} as const;

// Supported currencies
export const CURRENCIES = {
  INR: { symbol: '₹', code: 'INR', name: 'Indian Rupee' },
  USD: { symbol: '$', code: 'USD', name: 'US Dollar' },
  EUR: { symbol: '€', code: 'EUR', name: 'Euro' },
  GBP: { symbol: '£', code: 'GBP', name: 'British Pound' },
  JPY: { symbol: '¥', code: 'JPY', name: 'Japanese Yen' },
  AUD: { symbol: 'A$', code: 'AUD', name: 'Australian Dollar' },
  CAD: { symbol: 'C$', code: 'CAD', name: 'Canadian Dollar' },
  SGD: { symbol: 'S$', code: 'SGD', name: 'Singapore Dollar' },
  AED: { symbol: 'د.إ', code: 'AED', name: 'UAE Dirham' },
  SAR: { symbol: '﷼', code: 'SAR', name: 'Saudi Riyal' },
} as const;

export const DEFAULT_CURRENCY = CURRENCIES.INR;

// String constants for UI labels, messages, and text
export const STRINGS = {
  // Common UI Labels
  USER: 'User',
  CANCEL: 'Cancel',
  OK: 'OK',
  DELETE: 'Delete',
  EDIT: 'Edit',
  SAVE: 'Save',
  BACKUP: 'Backup',
  INCOME: 'Income',
  EXPENSE: 'Expense',
  BALANCE: 'Balance',
  TRANSACTION: 'transaction',
  TRANSACTIONS: 'transactions',
  ADD_TRANSACTION: 'Add Transaction',
  EDIT_TRANSACTION: 'Edit Transaction',
  SETTINGS: 'Settings',
  STATS: 'Stats',
  ACCOUNT: 'Account',
  FINANCIAL_SUMMARY: 'Financial Summary',
  
  // Filter Types
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
  CUSTOM: 'Custom',
  
  // View Types
  CHARTS_VIEW: 'Charts View',
  SUMMARY_VIEW: 'Summary View',
  
  // Chart Titles
  TOTAL_AMOUNT_BY_CATEGORY: 'Total Amount by Category',
  INCOME_BY_CATEGORY: 'Income by Category',
  EXPENSE_BY_CATEGORY: 'Expense by Category',
  EXPENSES_BY_CATEGORY: 'Expenses by Category',
  RECENT_TRANSACTIONS: 'Recent Transactions',
  TOTAL_EXPENSES: 'Total Expenses',
  
  // Messages
  NO_TRANSACTIONS_YET: 'No transactions yet',
  NO_TRANSACTIONS_IN_PERIOD: 'No transactions in this period',
  ERROR_LOADING_TRANSACTIONS: 'Error loading transactions',
  SOMETHING_WENT_WRONG: 'Something went wrong',
  ACCUMULATED_UNTIL: 'Accumulated until',
  CREATING_NEW_CATEGORY: 'Creating new category:',
  UNCATEGORIZED: 'Uncategorized',
  INVALID_DATE: 'Invalid Date',
  
  // Alert Titles
  LANGUAGE_CHANGED: 'Language Changed',
  EXPORT_SUCCESSFUL: 'Export Successful',
  EXPORT_FAILED: 'Export Failed',
  SIGN_IN_ERROR: 'Sign In Error',
  VALIDATION_ERROR: 'Validation Error',
  LOGOUT: 'Logout',
  ARE_YOU_SURE: 'Are you sure you want to logout?',
  
  // Alert Messages
  LANGUAGE_CHANGED_MESSAGE: (languageName: string) => `Language has been changed to ${languageName}`,
  EXPORT_SUCCESS_MESSAGE: (path: string) => `File saved to ${path}`,
  BACKUP_SUCCESS_MESSAGE: 'File exported successfully. Google Drive upload feature will be available soon.',
  BACKUP_TO_GOOGLE_DRIVE: 'Backup to Google Drive',
  
  // Error Messages
  INVALID_AMOUNT: 'Invalid amount',
  INVALID_CATEGORY: 'Invalid category',
  NOTE_TOO_LONG: 'Note is too long (max 500 characters)',
  FAILED_TO_SIGN_IN: 'Failed to sign in. Please try again.',
  GOOGLE_SIGNIN_REQUIRED: 'Google Sign-In is required. Please try again.',
  GOOGLE_SIGNIN_CONFIG_ERROR: 'Google Sign-In configuration error.\n\nPlease verify:\n1. SHA-1 certificate is added to Firebase Console\n2. Wait 5-10 minutes after adding SHA-1\n3. Web Client ID matches google-services.json\n4. OAuth consent screen is configured\n5. Rebuild the app after changes\n\nCheck console logs for details.',
  NETWORK_ERROR: 'Network error. Please check your internet connection.',
  AN_ERROR_OCCURRED_DURING_EXPORT: 'An error occurred during export.',
  INVALID_EXPORT_FORMAT: 'Invalid export format',
  INVALID_FILE_PATH: 'Invalid file path returned',
  BACKUP_FAILED: 'Backup Failed',
  FAILED_TO_SIGN_OUT: 'Failed to sign out',
  
  // Language Names
  LANGUAGE_ENGLISH: 'English',
  LANGUAGE_TAMIL: 'Tamil',
  LANGUAGE_HINDI: 'Hindi',
  
  // Export Service
  TRANSACTIONS_SHEET_NAME: 'Transactions',
  
  // Currency Symbol
  CURRENCY_SYMBOL: '₹',
  
  // Currency Messages
  CURRENCY_CHANGED: 'Currency Changed',
  CURRENCY_CHANGED_MESSAGE: (currencyName: string, symbol: string) => `Currency has been changed to ${currencyName} (${symbol})`,
  CURRENCY: 'Currency',
  FAILED_TO_CHANGE_CURRENCY: 'Failed to change currency. Please try again.',
  
  // Transaction Options
  MORE_OPTIONS: 'More Options',
  HIDE_OPTIONS: 'Hide Options',
  
  // Share App
  SHARE_APP: 'Share App',
  SHARE_APP_SUBTITLE: 'Share APK download link',
  SHARE_APP_MESSAGE: 'Check out this app: ',
  SHARE_APP_ERROR: 'Failed to share app link',
  APK_LINK_NOT_CONFIGURED: 'APK download link is not configured',
  
  // Settings Screen
  CATEGORIES: 'Categories',
  MANAGE_TRANSACTION_CATEGORIES: 'Manage your transaction categories',
  DOWNLOAD_YOUR_TRANSACTIONS: 'Download your transactions',
  SIGN_OUT_OF_ACCOUNT: 'Sign out of your account',
  
  // Transactions List Screen
  NO_TRANSACTIONS_YET_TITLE: 'No Transactions Yet',
  START_TRACKING_MESSAGE: 'Start tracking your income and expenses by adding your first transaction',
  
  // Export Data Screen
  EXPORT_DESCRIPTION: 'Export your transaction data to a file. You can choose between Excel (.xlsx) or CSV (.csv) format.',
  EXPORT_NOTE: 'Note: The exported file will be saved to your device\'s document directory. You can share it or move it to cloud storage.',
  SETTINGS_EXPORT_TO_EXCEL: 'Export to Excel (.xlsx)',
  SETTINGS_EXPORT_TO_CSV: 'Export to CSV (.csv)',
  
  // Backup Screen
  BACKUP_DESCRIPTION: 'Backup your transaction data to Google Drive to keep it safe and accessible across devices.',
  BACKUP_NOTE_1: 'Note: This feature will export your data and prepare it for upload to Google Drive. Full Google Drive integration is coming soon.',
  BACKUP_NOTE_2: 'For now, the file will be exported to your device. You can manually upload it to Google Drive if needed.',
  
  // Transaction Detail Screen
  GO_BACK: 'Go Back',
  TRANSACTION_NOT_FOUND: 'Transaction not found',
  
  // Language Settings Screen
  SELECT_PREFERRED_LANGUAGE: 'Select your preferred language for the app interface.',
  LANGUAGE_CHECKMARK: ' ✓',
  
  // Category Settings Screen
  MANAGE_CATEGORIES: 'Manage Categories',
  CATEGORIES: 'Categories',
  ADD: 'Add',
  NO_CATEGORIES_YET: 'No categories yet. Tap "Add" to create a new category.',
  CATEGORY_NAME_CANNOT_BE_EMPTY: 'Category name cannot be empty',
  CATEGORY_CREATED: 'Category Created',
  CATEGORY_CREATED_MESSAGE: (name: string) => `Category "${name}" has been created successfully.`,
  CATEGORY_UPDATED: 'Category Updated',
  CATEGORY_UPDATED_MESSAGE: 'Category has been updated successfully. All transactions with this category have been updated.',
  FAILED_TO_SAVE_CATEGORY: 'Failed to save category',
  ERROR: 'Error',
  LOADING_CATEGORIES: 'Loading categories...',
  ADD_CATEGORY: 'Add Category',
  EDIT_CATEGORY: 'Edit Category',
  CATEGORY_NAME: 'Category Name',
  ENTER_CATEGORY_NAME: 'Enter category name',
  EMOJI: 'Emoji',
  UPDATE_ALL_TRANSACTIONS_MESSAGE: 'This will update all transactions with this category name.',
  
  // Common fallbacks
  DATE: 'Date',
  LANGUAGE: 'Language',
} as const;

