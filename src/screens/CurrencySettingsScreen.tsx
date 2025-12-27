/**
 * Currency Settings Screen
 */

import React from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../components';
import { CURRENCIES, STRINGS, SPACING } from '../constants';
import { globalStyles } from '../styles/globalStyles';
import { useCurrency } from '../context/CurrencyContext';

const CurrencySettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { currency, setCurrency } = useCurrency();

  const changeCurrency = async (currencyCode: keyof typeof CURRENCIES) => {
    try {
      await setCurrency(currencyCode);
      const currencyName = CURRENCIES[currencyCode].name;
      const currencySymbol = CURRENCIES[currencyCode].symbol;
      try {
        Alert.alert(STRINGS.CURRENCY_CHANGED, STRINGS.CURRENCY_CHANGED_MESSAGE(currencyName, currencySymbol));
      } catch (alertError) {
        console.log('Error showing currency change alert:', alertError);
      }
    } catch (error) {
      console.log('Error changing currency:', error);
      try {
        Alert.alert(STRINGS.SIGN_IN_ERROR, STRINGS.FAILED_TO_CHANGE_CURRENCY);
      } catch (alertError) {
        console.log('Error showing currency error alert:', alertError);
      }
    }
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.title, { marginBottom: SPACING.md }]}>
        {STRINGS.CURRENCY}
      </Text>
      <Text style={[globalStyles.textSmall, { marginBottom: SPACING.lg }]}>
        Select your preferred currency. All amounts will be displayed in this currency.
      </Text>

      {Object.entries(CURRENCIES).map(([code, curr]) => (
        <Button
          key={code}
          title={`${curr.symbol} ${curr.name} (${curr.code})${currency.code === code ? ' ✓' : ''}`}
          onPress={() => changeCurrency(code as keyof typeof CURRENCIES)}
          variant={currency.code === code ? 'primary' : 'outline'}
          style={globalStyles.buttonMargin}
        />
      ))}
    </ScrollView>
  );
};

export default CurrencySettingsScreen;

