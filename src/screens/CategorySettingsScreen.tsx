/**
 * Category Settings Screen
 */

import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity, TextInput, Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useUserCategories } from '../hooks/useUserCategories';
import { useTransactions } from '../hooks/useTransactions';
import { updateCategory, createCategory } from '../services/categoryService';
import { globalStyles } from '../styles/globalStyles';
import { STRINGS, COLORS, SPACING, FONT_SIZES } from '../constants';
import { Card, Button } from '../components';
import { EmojiPicker } from '../components/EmojiPicker';
import type { Category } from '../services/categoryService';

const CategorySettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { categories, loading: categoriesLoading, refreshCategories } = useUserCategories();
  const { transactions } = useTransactions();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState<string>('📦');
  const [addingCategory, setAddingCategory] = useState(false);
  const [loading, setLoading] = useState(false);

  // Get category count
  const getCategoryCount = (categoryName: string): number => {
    if (!Array.isArray(transactions)) return 0;
    return transactions.filter(
      (tx) => tx?.category && typeof tx.category === 'string' && tx.category.trim().toLowerCase() === categoryName.toLowerCase()
    ).length;
  };

  // Get all categories with counts, sorted by name
  const categoriesWithCounts = useMemo(() => {
    return categories
      .map((category) => ({
        category,
        count: getCategoryCount(category.name),
      }))
      .sort((a, b) => a.category.name.localeCompare(b.category.name));
  }, [categories, transactions]);

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setNewCategoryName(category.name);
    setSelectedEmoji(category.emoji || '📦');
  };

  const handleAddCategory = () => {
    setAddingCategory(true);
    setNewCategoryName('');
    setSelectedEmoji('📦');
  };

  const handleSaveCategory = async () => {
    if (!editingCategory && !addingCategory) return;

    const trimmedNewName = newCategoryName.trim();

    if (!trimmedNewName) {
      Alert.alert(t('ALERTS_VALIDATION_ERROR'), t('CATEGORIES_CATEGORY_NAME_CANNOT_BE_EMPTY'));
      return;
    }

    try {
      setLoading(true);

      if (addingCategory) {
        // Create new category
        await createCategory(trimmedNewName, selectedEmoji);
        Alert.alert(
          t('CATEGORIES_CATEGORY_CREATED'),
          t('CATEGORIES_CATEGORY_CREATED_MESSAGE').replace('{{name}}', trimmedNewName),
          [{ text: t('COMMON_OK'), onPress: () => {
            setAddingCategory(false);
            setNewCategoryName('');
            setSelectedEmoji('📦');
            refreshCategories();
          }}]
        );
      } else if (editingCategory) {
        // Update existing category
        const nameChanged = trimmedNewName !== editingCategory.name;
        const emojiChanged = selectedEmoji !== (editingCategory.emoji || '📦');
        
        if (!nameChanged && !emojiChanged) {
          setEditingCategory(null);
          setNewCategoryName('');
          setSelectedEmoji('📦');
          return;
        }

        await updateCategory(editingCategory.id!, trimmedNewName, selectedEmoji);
        Alert.alert(
          t('CATEGORIES_CATEGORY_UPDATED'),
          t('CATEGORIES_CATEGORY_UPDATED_MESSAGE'),
          [{ text: t('COMMON_OK'), onPress: () => {
            setEditingCategory(null);
            setNewCategoryName('');
            setSelectedEmoji('📦');
            refreshCategories();
          }}]
        );
      }
    } catch (error) {
      console.log('Error saving category:', error);
      const errorMessage = error instanceof Error ? error.message : t('CATEGORIES_FAILED_TO_SAVE_CATEGORY');
      Alert.alert(t('ALERTS_ERROR'), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setAddingCategory(false);
    setNewCategoryName('');
    setSelectedEmoji('📦');
  };

  if (categoriesLoading) {
    return (
      <View style={[globalStyles.container, globalStyles.centerContainer]}>
        <Text style={globalStyles.text}>{t('CATEGORIES_LOADING_CATEGORIES')}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.sectionTitle, { marginBottom: SPACING.lg }]}>
        {t('CATEGORIES_MANAGE_CATEGORIES')}
      </Text>

      {/* All Categories Section */}
      <Card style={globalStyles.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md }}>
          <Text style={[globalStyles.label, { fontSize: FONT_SIZES.md, fontWeight: '600' }]}>
            {t('CATEGORIES_TITLE')} ({categories.length})
          </Text>
          <TouchableOpacity
            onPress={handleAddCategory}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: SPACING.sm,
              backgroundColor: COLORS.primary,
              borderRadius: 8,
            }}
          >
            <Icon name="add" size={20} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', marginLeft: SPACING.xs, fontWeight: '600', fontSize: FONT_SIZES.sm }}>
              {t('CATEGORIES_ADD')}
            </Text>
          </TouchableOpacity>
        </View>
        {categoriesWithCounts.length === 0 ? (
          <Text style={[globalStyles.textSmall, { color: COLORS.textSecondary, textAlign: 'center', padding: SPACING.lg }]}>
            {t('CATEGORIES_NO_CATEGORIES_YET')}
          </Text>
        ) : (
          <View style={{ gap: SPACING.sm }}>
            {categoriesWithCounts.map(({ category, count }) => (
              <View
                key={category.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: SPACING.md,
                  backgroundColor: COLORS.surface,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  {category.emoji && (
                    <Text style={{ fontSize: 24, marginRight: SPACING.sm }}>
                      {category.emoji}
                    </Text>
                  )}
                  <Text style={[globalStyles.text, { fontWeight: '500', flex: 1 }]}>
                    {category.name}
                  </Text>
                  <View
                    style={{
                      backgroundColor: COLORS.primary + '20',
                      borderRadius: 12,
                      paddingHorizontal: SPACING.sm,
                      paddingVertical: SPACING.xs,
                      marginLeft: SPACING.sm,
                    }}
                  >
                    <Text style={{ color: COLORS.primary, fontSize: FONT_SIZES.xs, fontWeight: '600' }}>
                      {count}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => handleEditCategory(category)}
                  style={{ marginLeft: SPACING.sm }}
                >
                  <Icon name="edit" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </Card>

      {/* Edit/Add Category Modal */}
      <Modal
        visible={!!editingCategory || addingCategory}
        transparent
        animationType="slide"
        onRequestClose={handleCancelEdit}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'flex-end',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }}
        >
          <View
            style={{
              backgroundColor: COLORS.surface,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: SPACING.lg,
              maxHeight: '80%',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg }}>
              <Text style={[globalStyles.title, { fontSize: 20 }]}>
                {addingCategory ? t('CATEGORIES_ADD_CATEGORY') : t('CATEGORIES_EDIT_CATEGORY')}
              </Text>
              <TouchableOpacity onPress={handleCancelEdit}>
                <Icon name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <Text style={[globalStyles.label, { marginBottom: SPACING.sm }]}>{t('CATEGORIES_CATEGORY_NAME')}</Text>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: 8,
                padding: SPACING.md,
                fontSize: FONT_SIZES.md,
                color: COLORS.text,
                backgroundColor: COLORS.surface,
                marginBottom: SPACING.md,
              }}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              placeholder={t('CATEGORIES_ENTER_CATEGORY_NAME')}
              autoFocus
              maxLength={50}
            />

            <Text style={[globalStyles.label, { marginBottom: SPACING.sm, marginTop: SPACING.md }]}>{t('CATEGORIES_EMOJI')}</Text>
            <View style={{
              borderWidth: 1,
              borderColor: COLORS.border,
              borderRadius: 8,
              padding: SPACING.md,
              backgroundColor: COLORS.surface,
              marginBottom: SPACING.md,
              maxHeight: 300,
            }}>
              <EmojiPicker
                selectedEmoji={selectedEmoji}
                onSelectEmoji={setSelectedEmoji}
              />
            </View>

            {editingCategory && !addingCategory && (
              <Text style={[globalStyles.textSmall, { color: COLORS.textSecondary, marginBottom: SPACING.lg }]}>
                {t('CATEGORIES_UPDATE_ALL_TRANSACTIONS_MESSAGE')}
              </Text>
            )}

            <View style={{ flexDirection: 'row', gap: SPACING.md }}>
              <Button
                title={t('COMMON_CANCEL')}
                onPress={handleCancelEdit}
                variant="outline"
                style={{ flex: 1 }}
                disabled={loading}
              />
              <Button
                title={t('COMMON_SAVE')}
                onPress={handleSaveCategory}
                style={{ flex: 1 }}
                loading={loading}
                disabled={loading}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default CategorySettingsScreen;

