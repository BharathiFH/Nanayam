/**
 * Type definitions for Nanayam App
 */

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id?: string;
  type: TransactionType;
  amount: number;
  category: string;
  note: string;
  date: string | Date;
  userId: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface User {
  uid: string;
  name: string | null;
  email: string | null;
  photoURL: string | null;
  createdAt?: any;
}

export interface NavigationParams {
  MainTabs: undefined;
  Dashboard: undefined;
  TransactionsList: undefined;
  TransactionDetail: { transaction: Transaction };
  AddEditTransaction: { transaction?: Transaction } | undefined;
  SettingsHome: undefined;
  CategorySettings: undefined;
  CurrencySettings: undefined;
  LanguageSettings: undefined;
  ExportData: undefined;
  Backup: undefined;
  Stats: undefined;
  Account: undefined;
  Login: undefined;
  [key: string]: any;
}

export type RootStackParamList = NavigationParams;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

