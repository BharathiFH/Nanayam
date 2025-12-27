/**
 * Bottom Tab Navigator
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { COLORS, STRINGS } from '../constants';

// Screens
import TransactionsListScreen from '../screens/TransactionsListScreen';
import TransactionDetailScreen from '../screens/TransactionDetailScreen';
import StatsScreen from '../screens/StatsScreen';
import AccountScreen from '../screens/AccountScreen';
import SettingsScreen from '../screens/SettingsScreen';
import CategorySettingsScreen from '../screens/CategorySettingsScreen';
import CurrencySettingsScreen from '../screens/CurrencySettingsScreen';
import LanguageSettingsScreen from '../screens/LanguageSettingsScreen';
import ExportDataScreen from '../screens/ExportDataScreen';
import BackupScreen from '../screens/BackupScreen';

// Stack Navigator for nested screens
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddEditTransactionScreen from '../screens/AddEditTransactionScreen';
import type { RootStackParamList } from '../types';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

// Transactions Stack (includes TransactionsList, TransactionDetail, and AddEditTransaction)
const TransactionsStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="TransactionsList"
        component={TransactionsListScreen}
        options={{ headerShown: true, title: STRINGS.TRANSACTIONS }}
      />
      <Stack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{ headerShown: true, title: 'Transaction Details' }}
      />
      <Stack.Screen
        name="AddEditTransaction"
        component={AddEditTransactionScreen}
        options={({ route }) => ({
          title: route.params?.transaction ? STRINGS.EDIT_TRANSACTION : STRINGS.ADD_TRANSACTION,
        })}
      />
    </Stack.Navigator>
  );
};

// Settings Stack (includes Settings and sub-settings screens)
const SettingsStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={({ route }) => ({ 
          headerShown: true, 
          title: STRINGS.SETTINGS 
        })}
      />
      <Stack.Screen
        name="CategorySettings"
        component={CategorySettingsScreen}
        options={{ headerShown: true, title: 'Categories' }}
      />
      <Stack.Screen
        name="CurrencySettings"
        component={CurrencySettingsScreen}
        options={{ headerShown: true, title: STRINGS.CURRENCY }}
      />
      <Stack.Screen
        name="LanguageSettings"
        component={LanguageSettingsScreen}
        options={{ headerShown: true, title: 'Language' }}
      />
      <Stack.Screen
        name="ExportData"
        component={ExportDataScreen}
        options={{ headerShown: true, title: 'Export Data' }}
      />
      <Stack.Screen
        name="Backup"
        component={BackupScreen}
        options={{ headerShown: true, title: STRINGS.BACKUP }}
      />
    </Stack.Navigator>
  );
};

export const BottomTabNavigator: React.FC = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarHideOnKeyboard: false,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          paddingBottom: Math.max(insets.bottom, 5),
          paddingTop: 5,
          height: 60 + Math.max(insets.bottom - 5, 0),
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Transactions"
        component={TransactionsStack}
        options={{
          tabBarLabel: t('transactions.title'),
          tabBarIcon: ({ color, size }) => (
            <Icon name="list" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          tabBarLabel: STRINGS.STATS,
          tabBarIcon: ({ color, size }) => (
            <Icon name="bar-chart" size={size} color={color} />
          ),
          headerShown: true,
          title: STRINGS.STATS,
        }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{
          tabBarLabel: STRINGS.ACCOUNT,
          tabBarIcon: ({ color, size }) => (
            <Icon name="account-balance-wallet" size={size} color={color} />
          ),
          headerShown: true,
          title: STRINGS.ACCOUNT,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsStack}
        options={{
          tabBarLabel: t('settings.title'),
          tabBarIcon: ({ color, size }) => (
            <Icon name="settings" size={size} color={color} />
          ),
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
};

