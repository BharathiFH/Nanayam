/**
 * Emoji Picker Component
 */

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants';

interface EmojiPickerProps {
  selectedEmoji?: string;
  onSelectEmoji: (emoji: string) => void;
}

// Popular emojis organized by category
const EMOJI_CATEGORIES = {
  'Food & Drinks': ['🍔', '🍕', '🍟', '🌮', '🍜', '🍱', '🍰', '🍫', '☕', '🥤', '🍺', '🍷'],
  'Transport': ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛴', '🚲', '🛵', '✈️', '🚢'],
  'Shopping': ['🛍️', '👕', '👔', '👗', '👠', '💄', '💍', '⌚', '📱', '💻', '🖥️', '🎮'],
  'Bills & Finance': ['💳', '💵', '💴', '💶', '💷', '💰', '💸', '📊', '📈', '💼'],
  'Entertainment': ['🎬', '🎮', '🎯', '🎨', '🎭', '🎪', '🎤', '🎧', '🎸', '🎹', '🎺', '🎻'],
  'Health & Fitness': ['🏥', '💊', '💉', '🏋️', '🤸', '🧘', '🏃', '🚴', '🏊', '⚽', '🏀', '🎾'],
  'Education': ['📚', '📖', '📝', '✏️', '📐', '🔬', '🧪', '🎓', '📊', '📈'],
  'Home & Living': ['🏠', '🏡', '🏢', '🏬', '🏭', '🏯', '🏰', '⛺', '🛏️', '🛋️', '🚿', '🛁'],
  'General': ['📦', '📮', '📧', '📞', '📱', '💡', '🔦', '🕯️', '🧯', '🛒', '🎁', '🎉', '🎊', '🎈', '🎀'],
  'Nature': ['🌳', '🌲', '🌴', '🌵', '🌷', '🌹', '🌺', '🌸', '🌻', '🌼', '🌾', '🌿'],
  'Weather': ['☀️', '🌤️', '⛅', '🌦️', '☁️', '🌧️', '⛈️', '🌩️', '❄️', '☃️', '⛄', '🌨️'],
  'Activities': ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🏒', '🏑'],
};

const ALL_EMOJIS = Object.values(EMOJI_CATEGORIES).flat();

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ selectedEmoji, onSelectEmoji }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Emoji</Text>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (
          <View key={category} style={styles.categorySection}>
            <Text style={styles.categoryTitle}>{category}</Text>
            <View style={styles.emojiGrid}>
              {emojis.map((emoji, index) => (
                <TouchableOpacity
                  key={`${category}-${index}`}
                  style={[
                    styles.emojiButton,
                    selectedEmoji === emoji && styles.emojiButtonSelected,
                  ]}
                  onPress={() => onSelectEmoji(emoji)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.emoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    maxHeight: 400,
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  scrollView: {
    maxHeight: 350,
  },
  categorySection: {
    marginBottom: SPACING.lg,
  },
  categoryTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  emojiButton: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiButtonSelected: {
    backgroundColor: COLORS.primary + '20',
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  emoji: {
    fontSize: 24,
  },
});

