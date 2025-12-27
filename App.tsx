/**
 * Nanayam - Financial Management App
 * @format
 */

import React from 'react';
import { StatusBar, useColorScheme, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useAuth } from './src/hooks/useAuth';
import { LoadingSpinner } from './src/components';
import './src/locales/i18n'; // Initialize i18n

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <SafeAreaProvider>
        <LoadingSpinner />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <NavigationContainer>
        <AppNavigator isAuthenticated={!!user} />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
