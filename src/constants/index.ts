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

