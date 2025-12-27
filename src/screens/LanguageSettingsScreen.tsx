/**
 * Language Settings Screen
 */

import React from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../components';
import { SUPPORTED_LANGUAGES, STRINGS, SPACING } from '../constants';
import { globalStyles } from '../styles/globalStyles';
import i18next from '../locales/i18n';

const LanguageSettingsScreen: React.FC = () => {
  const { t } = useTranslation();

  const changeLanguage = (lng: string) => {
    try {
      if (!lng || typeof lng !== 'string') {
        console.log('Invalid language code');
        return;
      }

      i18next.changeLanguage(lng);
      const languageName = lng === 'en' ? STRINGS.LANGUAGE_ENGLISH : lng === 'ta' ? STRINGS.LANGUAGE_TAMIL : lng === 'hi' ? STRINGS.LANGUAGE_HINDI : lng;
      try {
        Alert.alert(STRINGS.LANGUAGE_CHANGED, STRINGS.LANGUAGE_CHANGED_MESSAGE(languageName));
      } catch (alertError) {
        console.log('Error showing language change alert:', alertError);
      }
    } catch (error) {
      console.log('Error changing language:', error);
    }
  };

  const currentLanguage = i18next.language || 'en';
  const getLanguageName = (code: string) => {
    return code === 'en' ? STRINGS.LANGUAGE_ENGLISH : code === 'ta' ? STRINGS.LANGUAGE_TAMIL : code === 'hi' ? STRINGS.LANGUAGE_HINDI : code;
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.title, { marginBottom: SPACING.md }]}>
        {t('settings.language') || 'Language'}
      </Text>
      <Text style={[globalStyles.textSmall, { marginBottom: SPACING.lg }]}>
        Select your preferred language for the app interface.
      </Text>

      <Button
        title={`${STRINGS.LANGUAGE_ENGLISH}${currentLanguage === SUPPORTED_LANGUAGES.EN ? ' ✓' : ''}`}
        onPress={() => changeLanguage(SUPPORTED_LANGUAGES.EN)}
        variant={currentLanguage === SUPPORTED_LANGUAGES.EN ? 'primary' : 'outline'}
        style={globalStyles.buttonMargin}
      />
      <Button
        title={`${STRINGS.LANGUAGE_TAMIL}${currentLanguage === SUPPORTED_LANGUAGES.TA ? ' ✓' : ''}`}
        onPress={() => changeLanguage(SUPPORTED_LANGUAGES.TA)}
        variant={currentLanguage === SUPPORTED_LANGUAGES.TA ? 'primary' : 'outline'}
        style={globalStyles.buttonMargin}
      />
      <Button
        title={`${STRINGS.LANGUAGE_HINDI}${currentLanguage === SUPPORTED_LANGUAGES.HI ? ' ✓' : ''}`}
        onPress={() => changeLanguage(SUPPORTED_LANGUAGES.HI)}
        variant={currentLanguage === SUPPORTED_LANGUAGES.HI ? 'primary' : 'outline'}
        style={globalStyles.buttonMargin}
      />
    </ScrollView>
  );
};

export default LanguageSettingsScreen;

