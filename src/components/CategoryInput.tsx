/**
 * Category Input Component with Autocomplete Suggestions
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../constants';
import { useTranslation } from 'react-i18next';
import { useCategories } from '../hooks/useCategories';
import { useUserCategories } from '../hooks/useUserCategories';
import { getCategoryEmoji } from '../utils/categoryEmoji';

interface CategoryInputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export const CategoryInput: React.FC<CategoryInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  containerStyle,
}) => {
  const { t } = useTranslation();
  const { categories } = useCategories();
  const { categories: userCategories } = useUserCategories();
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Get emoji for the selected category
  const selectedCategoryEmoji = useMemo(() => {
    return getCategoryEmoji(value, userCategories);
  }, [value, userCategories]);

  const filteredSuggestions = useMemo(() => {
    if (!value || value.trim() === '') {
      return categories.slice(0, 10); // Show top 10 categories when input is empty
    }

    const searchTerm = value.toLowerCase().trim();
    const matches = categories.filter((cat) =>
      cat.toLowerCase().includes(searchTerm)
    );

    // If exact match exists, don't show it in suggestions (user can just select it)
    const exactMatch = matches.find((cat) => cat.toLowerCase() === searchTerm);
    if (exactMatch) {
      return matches.filter((cat) => cat !== exactMatch).slice(0, 9);
    }

    return matches.slice(0, 10); // Limit to 10 suggestions
  }, [value, categories]);

  const handleSelectCategory = (category: string) => {
    onChangeText(category);
    setShowSuggestions(false);
    setIsFocused(false);
  };

  const handleFocus = () => {
    setIsFocused(true);
    setShowSuggestions(true);
  };

  const handleBlur = () => {
    // Delay to allow suggestion selection
    setTimeout(() => {
      setIsFocused(false);
      setShowSuggestions(false);
    }, 200);
  };

  const handleChangeText = (text: string) => {
    try {
      // Limit category length and sanitize
      const sanitized = String(text || '').substring(0, 100).trim();
      onChangeText(sanitized);
      setShowSuggestions(true);
    } catch (error) {
      console.log('Error handling category input:', error);
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          {value && value.trim() !== '' && (
            <Text style={styles.emojiPrefix}>{selectedCategoryEmoji}</Text>
          )}
          <TextInput
            style={[
              styles.input,
              error && styles.inputError,
              isFocused && styles.inputFocused,
              value && value.trim() !== '' && styles.inputWithEmoji,
            ]}
            value={value}
            onChangeText={handleChangeText}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            placeholderTextColor={COLORS.textSecondary}
          />
        </View>
        {showSuggestions && filteredSuggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            <FlatList
              data={filteredSuggestions}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const itemEmoji = getCategoryEmoji(item, userCategories);
                return (
                  <TouchableOpacity
                    style={styles.suggestionItem}
                    onPress={() => handleSelectCategory(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.suggestionEmoji}>{itemEmoji}</Text>
                    <Text style={styles.suggestionText}>{item}</Text>
                  </TouchableOpacity>
                );
              }}
              style={styles.suggestionsList}
              contentContainerStyle={styles.suggestionsListContent}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={false}
              scrollEnabled={true}
              showsVerticalScrollIndicator={true}
            />
          </View>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
      {!error &&
        value &&
        value.trim() !== '' &&
        !categories.some((cat) => cat.toLowerCase() === value.toLowerCase().trim()) && (
          <Text style={styles.hintText}>
            {t('COMMON_CREATING_NEW_CATEGORY')} "{value.trim()}"
          </Text>
        )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
    zIndex: 1,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  inputContainer: {
    position: 'relative',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  emojiPrefix: {
    fontSize: FONT_SIZES.lg,
    position: 'absolute',
    left: SPACING.md + 2,
    zIndex: 1,
    lineHeight: FONT_SIZES.lg + 4,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    flex: 1,
  },
  inputWithEmoji: {
    paddingLeft: SPACING.xl + SPACING.sm,
  },
  inputFocused: {
    borderColor: COLORS.primary,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  suggestionsContainer: {
    // position: 'absolute',
    // top: '100%',
    left: 0,
    right: 0,
    marginTop: SPACING.xs,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxHeight: 200,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    // zIndex: 1000,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionsListContent: {
    paddingVertical: SPACING.xs,
  },
  suggestionItem: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  suggestionEmoji: {
    fontSize: FONT_SIZES.lg,
    marginRight: SPACING.sm,
  },
  suggestionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    flex: 1,
  },
  errorText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  hintText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontStyle: 'italic',
  },
});
