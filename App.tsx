/**
 * Nanayam - Financial Management App
 * @format
 */

import React, { useEffect, useState, ErrorInfo } from 'react';
import { StatusBar, useColorScheme, View, Text } from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { linking } from './src/navigation/links';
import { useAuth } from './src/hooks/useAuth';
import { LoadingSpinner } from './src/components';
import { globalStyles } from './src/styles/globalStyles';
import { STRINGS } from './src/constants';
import { CurrencyProvider } from './src/context/CurrencyContext';
import { i18nInit } from './src/locales/i18n'; // Initialize i18n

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
        <View
          style={[
            globalStyles.centerContainer,
            { padding: 20, backgroundColor: '#fff' },
          ]}
        >
          <Text
            style={[globalStyles.errorText, { fontSize: 18, marginBottom: 10 }]}
          >
            {STRINGS.SOMETHING_WENT_WRONG}
          </Text>
          <Text style={[globalStyles.textSmall, { textAlign: 'center' }]}>
            {this.state.error?.message}
          </Text>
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
  const [i18nReady, setI18nReady] = useState(false);

  useEffect(() => {
    // Initialize i18n first
    i18nInit
      .then(() => {
        setI18nReady(true);
      })
      .catch(error => {
        console.log('Error initializing i18n:', error);
        // Continue even if i18n init fails
        setI18nReady(true);
      });
  }, []);

  useEffect(() => {
    // Wait for app to be fully initialized (auth + i18n) before hiding splash
    if (!loading && i18nReady) {
      // Add a delay to ensure React Native bridge is ready
      const timer = setTimeout(() => {
        try {
          if (!splashHidden) {
            SplashScreen.hide();
            setSplashHidden(true);
          }
          setAppReady(true);
        } catch (error) {
          console.log('Error hiding splash screen:', error);
          // Continue even if hide fails
          setSplashHidden(true);
          setAppReady(true);
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [loading, i18nReady, splashHidden]);

  if (loading || !appReady || !i18nReady) {
    return (
      <SafeAreaProvider>
        <LoadingSpinner />
      </SafeAreaProvider>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <CurrencyProvider>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
          <NavigationContainer
            linking={linking}
            onUnhandledAction={action => {
              console.log('Unhandled navigation action:', {
                type: action?.type,
                payload: action?.payload,
                source: action?.source,
                target: action?.target,
                fullAction: action,
              });
            }}
          >
            <AppNavigator isAuthenticated={!!user} />
          </NavigationContainer>
        </CurrencyProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

export default App;
