/**
 * Navigation links constants
 * Centralized location for all route paths and deep linking configuration
 */

export const NAVIGATION_LINKS = {
  // Auth routes
  LOGIN: '/login',

  // Main tabs
  MAIN_TABS: '/',

  // Transactions routes
  TRANSACTIONS: '/transactions',
  TRANSACTIONS_LIST: '/transactions',
  TRANSACTION_DETAIL: '/transactions/:id',
  ADD_TRANSACTION: '/transactions/add',
  EDIT_TRANSACTION: '/transactions/edit/:id',

  // Stats routes
  STATS: '/stats',

  // Account routes
  ACCOUNT: '/account',

  // Settings routes
  SETTINGS: '/settings',
  CATEGORY_SETTINGS: '/settings/categories',
  CURRENCY_SETTINGS: '/settings/currency',
  LANGUAGE_SETTINGS: '/settings/language',
  EXPORT_DATA: '/settings/export',
  BACKUP: '/settings/backup',
} as const;

/**
 * Helper function to generate navigation paths with parameters
 */
export const createNavigationPath = {
  transactionDetail: (id: string) => `/transactions/${id}`,
  editTransaction: (id: string) => `/transactions/edit/${id}`,
};

/**
 * React Navigation linking configuration for deep linking
 */
export const linking = {
  prefixes: ['nanayam://', 'https://nanayam.app', 'http://localhost:3000'],
  config: {
    screens: {
      // Root stack
      Login: {
        path: NAVIGATION_LINKS.LOGIN,
      },
      MainTabs: {
        path: NAVIGATION_LINKS.MAIN_TABS,
        screens: {
          // Account tab - default initial route (empty path matches root /)
          Account: {
            path: '', // Empty path makes Account the default route for MainTabs root
          },
          // Transactions tab (stack)
          Transactions: {
            path: NAVIGATION_LINKS.TRANSACTIONS,
            screens: {
              TransactionsList: {
                path: NAVIGATION_LINKS.TRANSACTIONS_LIST,
              },
              TransactionDetail: {
                path: NAVIGATION_LINKS.TRANSACTION_DETAIL,
                parse: {
                  id: (id: string) => id,
                },
              },
              AddEditTransaction: {
                // Use edit path pattern - the screen will handle add/edit based on params
                // For add, navigate programmatically without id
                path: '/transactions/edit/:id?',
                parse: {
                  id: (id: string) => id || undefined,
                },
              },
            },
          },
          // Stats tab
          Stats: {
            path: NAVIGATION_LINKS.STATS,
          },
          // Settings tab (stack)
          Settings: {
            path: NAVIGATION_LINKS.SETTINGS,
            screens: {
              SettingsHome: {
                path: 'home', // Changed from '' to avoid conflict with Account's empty path
              },
              CategorySettings: {
                path: NAVIGATION_LINKS.CATEGORY_SETTINGS.replace(
                  '/settings',
                  '',
                ),
              },
              CurrencySettings: {
                path: NAVIGATION_LINKS.CURRENCY_SETTINGS.replace(
                  '/settings',
                  '',
                ),
              },
              LanguageSettings: {
                path: NAVIGATION_LINKS.LANGUAGE_SETTINGS.replace(
                  '/settings',
                  '',
                ),
              },
              ExportData: {
                path: NAVIGATION_LINKS.EXPORT_DATA.replace('/settings', ''),
              },
              Backup: {
                path: NAVIGATION_LINKS.BACKUP.replace('/settings', ''),
              },
            },
          },
        },
      },
    },
  },
};

