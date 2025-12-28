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
        Alert.alert(t('ALERTS_CURRENCY_CHANGED'), t('ALERTS_CURRENCY_CHANGED_MESSAGE').replace('{{currencyName}}', currencyName).replace('{{symbol}}', currencySymbol));
      } catch (alertError) {
        console.log('Error showing currency change alert:', alertError);
      }
    } catch (error) {
      console.log('Error changing currency:', error);
      try {
        Alert.alert(t('ALERTS_SIGN_IN_ERROR'), t('ALERTS_FAILED_TO_CHANGE_CURRENCY'));
      } catch (alertError) {
        console.log('Error showing currency error alert:', alertError);
      }
    }
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.title, { marginBottom: SPACING.md }]}>
        {t('COMMON_CURRENCY')}
      </Text>
      <Text style={[globalStyles.textSmall, { marginBottom: SPACING.lg }]}>
        {t('CURRENCY_SELECT_DESCRIPTION')}
      </Text>

      {Object.entries(CURRENCIES).map(([code, curr]) => (
        <Button
          key={code}
          title={`${curr.symbol} ${curr.name} (${curr.code})${currency.code === code ? t('CURRENCY_CHECKMARK') : ''}`}
          onPress={() => changeCurrency(code as keyof typeof CURRENCIES)}
          variant={currency.code === code ? 'primary' : 'outline'}
          style={globalStyles.buttonMargin}
        />
      ))}
    </ScrollView>
  );
};

export default CurrencySettingsScreen;

