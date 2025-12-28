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
      const languageName = lng === 'en' ? t('LANGUAGES_ENGLISH') : lng === 'ta' ? t('LANGUAGES_TAMIL') : lng === 'hi' ? t('LANGUAGES_HINDI') : lng;
      try {
        Alert.alert(t('ALERTS_LANGUAGE_CHANGED'), t('ALERTS_LANGUAGE_CHANGED_MESSAGE').replace('{{languageName}}', languageName));
      } catch (alertError) {
        console.log('Error showing language change alert:', alertError);
      }
    } catch (error) {
      console.log('Error changing language:', error);
    }
  };

  const currentLanguage = i18next.language || 'en';
  const getLanguageName = (code: string) => {
    return code === 'en' ? t('LANGUAGES_ENGLISH') : code === 'ta' ? t('LANGUAGES_TAMIL') : code === 'hi' ? t('LANGUAGES_HINDI') : code;
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.title, { marginBottom: SPACING.md }]}>
        {t('SETTINGS_LANGUAGE')}
      </Text>
      <Text style={[globalStyles.textSmall, { marginBottom: SPACING.lg }]}>
        {t('LANGUAGES_SELECT_PREFERRED_LANGUAGE')}
      </Text>

      <Button
        title={`${t('LANGUAGES_ENGLISH')}${currentLanguage === SUPPORTED_LANGUAGES.EN ? t('LANGUAGES_CHECKMARK') : ''}`}
        onPress={() => changeLanguage(SUPPORTED_LANGUAGES.EN)}
        variant={currentLanguage === SUPPORTED_LANGUAGES.EN ? 'primary' : 'outline'}
        style={globalStyles.buttonMargin}
      />
      <Button
        title={`${t('LANGUAGES_TAMIL')}${currentLanguage === SUPPORTED_LANGUAGES.TA ? t('LANGUAGES_CHECKMARK') : ''}`}
        onPress={() => changeLanguage(SUPPORTED_LANGUAGES.TA)}
        variant={currentLanguage === SUPPORTED_LANGUAGES.TA ? 'primary' : 'outline'}
        style={globalStyles.buttonMargin}
      />
      <Button
        title={`${t('LANGUAGES_HINDI')}${currentLanguage === SUPPORTED_LANGUAGES.HI ? t('LANGUAGES_CHECKMARK') : ''}`}
        onPress={() => changeLanguage(SUPPORTED_LANGUAGES.HI)}
        variant={currentLanguage === SUPPORTED_LANGUAGES.HI ? 'primary' : 'outline'}
        style={globalStyles.buttonMargin}
      />
    </ScrollView>
  );
};

export default LanguageSettingsScreen;

