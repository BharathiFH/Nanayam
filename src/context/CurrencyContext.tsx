/**
 * Currency Context for managing selected currency across the app
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CURRENCIES, DEFAULT_CURRENCY } from '../constants';

type CurrencyCode = keyof typeof CURRENCIES;
type Currency = typeof CURRENCIES[CurrencyCode];

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currencyCode: CurrencyCode) => Promise<void>;
  currencySymbol: string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const CURRENCY_STORAGE_KEY = '@nanayam:currency';

interface CurrencyProviderProps {
  children: ReactNode;
}

export const CurrencyProvider: React.FC<CurrencyProviderProps> = ({ children }) => {
  const [currency, setCurrencyState] = useState<Currency>(DEFAULT_CURRENCY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCurrency();
  }, []);

  const loadCurrency = async () => {
    try {
      const savedCurrencyCode = await AsyncStorage.getItem(CURRENCY_STORAGE_KEY);
      if (savedCurrencyCode && savedCurrencyCode in CURRENCIES) {
        setCurrencyState(CURRENCIES[savedCurrencyCode as CurrencyCode]);
      } else {
        setCurrencyState(DEFAULT_CURRENCY);
      }
    } catch (error) {
      console.log('Error loading currency preference:', error);
      setCurrencyState(DEFAULT_CURRENCY);
    } finally {
      setLoading(false);
    }
  };

  const setCurrency = async (currencyCode: CurrencyCode) => {
    try {
      const newCurrency = CURRENCIES[currencyCode];
      if (!newCurrency) {
        throw new Error('Invalid currency code');
      }
      setCurrencyState(newCurrency);
      await AsyncStorage.setItem(CURRENCY_STORAGE_KEY, currencyCode);
    } catch (error) {
      console.log('Error saving currency preference:', error);
      throw error;
    }
  };

  if (loading) {
    return null; // Or return a loading spinner
  }

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        currencySymbol: currency.symbol,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

