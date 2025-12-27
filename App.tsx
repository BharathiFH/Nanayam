/**
 * Nanayam - Financial Management App
 * @format
 */

import React, { useEffect, useState, ErrorInfo } from 'react';
import { StatusBar, useColorScheme, View, Text, StyleSheet } from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useAuth } from './src/hooks/useAuth';
import { LoadingSpinner } from './src/components';
import './src/locales/i18n'; // Initialize i18n

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Something went wrong</Text>
          <Text style={styles.errorDetails}>{this.state.error?.message}</Text>
        </View>
      );
    }

    return this.props.children;
  }
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const { user, loading } = useAuth();
  const [splashHidden, setSplashHidden] = useState(false);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    // Wait for app to be fully initialized before hiding splash
    if (!loading) {
      // Add a delay to ensure React Native bridge is ready
      const timer = setTimeout(() => {
        try {
          if (!splashHidden) {
            SplashScreen.hide();
            setSplashHidden(true);
          }
          setAppReady(true);
        } catch (error) {
          console.warn('Error hiding splash screen:', error);
          // Continue even if hide fails
          setSplashHidden(true);
          setAppReady(true);
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [loading, splashHidden]);

  if (loading || !appReady) {
    return (
      <SafeAreaProvider>
        <LoadingSpinner />
      </SafeAreaProvider>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <NavigationContainer>
          <AppNavigator isAuthenticated={!!user} />
        </NavigationContainer>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#F44336',
  },
  errorDetails: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default App;
