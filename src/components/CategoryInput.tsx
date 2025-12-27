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
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, STRINGS } from '../constants';
import { useCategories } from '../hooks/useCategories';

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
  const { categories } = useCategories();
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredSuggestions = useMemo(() => {
    if (!value || value.trim() === '') {
      return categories.slice(0, 10); // Show top 10 categories when input is empty
    }

    const searchTerm = value.toLowerCase().trim();
    const matches = categories.filter((cat) => cat.toLowerCase().includes(searchTerm));
    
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
        <TextInput
          style={[
            styles.input,
            error && styles.inputError,
            isFocused && styles.inputFocused,
          ]}
          value={value}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
        />
        {showSuggestions && filteredSuggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            <FlatList
              data={filteredSuggestions}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.suggestionItem}
                  onPress={() => handleSelectCategory(item)}
                >
                  <Text style={styles.suggestionText}>{item}</Text>
                </TouchableOpacity>
              )}
              style={styles.suggestionsList}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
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
          {STRINGS.CREATING_NEW_CATEGORY} "{value.trim()}"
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
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  inputFocused: {
    borderColor: COLORS.primary,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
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
    zIndex: 1000,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  suggestionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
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

