/**
 * Bottom Tab Navigator
 */

import React from 'react';
import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../constants';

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
  const { t } = useTranslation();

  React.useEffect(() => {
    console.log('TransactionsStack: Component mounted');
  }, []);

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="TransactionsList"
        component={TransactionsListScreen}
        options={{ headerShown: true, title: t('TRANSACTIONS_TITLE') }}
      />
      <Stack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{ headerShown: true, title: t('TRANSACTIONS_TITLE') }}
      />
      <Stack.Screen
        name="AddEditTransaction"
        component={AddEditTransactionScreen}
        options={({ route }) => ({
          title: route.params?.transaction
            ? t('TRANSACTIONS_EDIT_TRANSACTION')
            : t('TRANSACTIONS_ADD_TRANSACTION'),
        })}
      />
    </Stack.Navigator>
  );
};

// Settings Stack (includes SettingsHome and sub-settings screens)
const SettingsStack = () => {
  const { t } = useTranslation();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="SettingsHome"
        component={SettingsScreen}
        options={{
          headerShown: true,
          title: t('SETTINGS_TITLE'),
        }}
      />
      <Stack.Screen
        name="CategorySettings"
        component={CategorySettingsScreen}
        options={{ headerShown: true, title: t('CATEGORIES_TITLE') }}
      />
      <Stack.Screen
        name="CurrencySettings"
        component={CurrencySettingsScreen}
        options={{ headerShown: true, title: t('COMMON_CURRENCY') }}
      />
      <Stack.Screen
        name="LanguageSettings"
        component={LanguageSettingsScreen}
        options={{ headerShown: true, title: t('SETTINGS_LANGUAGE') }}
      />
      <Stack.Screen
        name="ExportData"
        component={ExportDataScreen}
        options={{ headerShown: true, title: t('SETTINGS_EXPORT') }}
      />
      <Stack.Screen
        name="Backup"
        component={BackupScreen}
        options={{ headerShown: true, title: t('COMMON_BACKUP') }}
      />
    </Stack.Navigator>
  );
};

export const BottomTabNavigator: React.FC = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  // Debug logging
  React.useEffect(() => {
    console.log('BottomTabNavigator: Component mounted');
    return () => {
      console.log('BottomTabNavigator: Component unmounted');
    };
  }, []);

  try {
    return (
      <Tab.Navigator
        initialRouteName="Account"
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
            tabBarLabel: t('TRANSACTIONS_TITLE'),
            tabBarIcon: ({ color, size }) => (
              <Icon name="list" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{
            tabBarLabel: t('COMMON_STATS'),
            tabBarIcon: ({ color, size }) => (
              <Icon name="bar-chart" size={size} color={color} />
            ),
            headerShown: true,
            title: t('COMMON_STATS'),
          }}
        />
        <Tab.Screen
          name="Account"
          component={AccountScreen}
          options={{
            tabBarLabel: t('COMMON_ACCOUNT'),
            tabBarIcon: ({ color, size }) => (
              <Icon name="account-balance-wallet" size={size} color={color} />
            ),
            headerShown: true,
            title: t('COMMON_ACCOUNT'),
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsStack}
          options={{
            tabBarLabel: t('SETTINGS_TITLE'),
            tabBarIcon: ({ color, size }) => (
              <Icon name="settings" size={size} color={color} />
            ),
            headerShown: false,
          }}
        />
      </Tab.Navigator>
    );
  } catch (error) {
    console.error('BottomTabNavigator Error:', error);
    // Fallback: render a simple error view
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <Text style={{ fontSize: 18, color: COLORS.error, marginBottom: 10 }}>
          Navigation Error
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: COLORS.textSecondary,
            textAlign: 'center',
          }}
        >
          {error instanceof Error ? error.message : String(error)}
        </Text>
      </View>
    );
  }
};

