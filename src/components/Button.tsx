/**
 * Reusable Button component with debouncing
 */

import React, { useRef, useCallback } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../constants';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  debounceMs?: number;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  debounceMs = 300,
}) => {
  const lastPressTime = useRef<number>(0);
  const isProcessing = useRef<boolean>(false);

  const handlePress = useCallback(() => {
    const now = Date.now();
    
    // Prevent multiple rapid presses
    if (isProcessing.current || disabled || loading) {
      return;
    }

    // Debounce check
    if (now - lastPressTime.current < debounceMs) {
      return;
    }

    lastPressTime.current = now;
    isProcessing.current = true;

    try {
      onPress();
    } catch (error) {
      console.log('Button press error:', error);
    } finally {
      // Reset processing flag after debounce period
      setTimeout(() => {
        isProcessing.current = false;
      }, debounceMs);
    }
  }, [onPress, disabled, loading, debounceMs]);

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.lg,
      borderRadius: BORDER_RADIUS.md,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
    };

    if (disabled || loading || isProcessing.current) {
      return {
        ...baseStyle,
        backgroundColor: COLORS.border,
        opacity: 0.6,
      };
    }

    switch (variant) {
      case 'primary':
        return { ...baseStyle, backgroundColor: COLORS.primary };
      case 'secondary':
        return { ...baseStyle, backgroundColor: COLORS.secondary };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: COLORS.primary,
        };
      case 'danger':
        return { ...baseStyle, backgroundColor: COLORS.error };
      default:
        return { ...baseStyle, backgroundColor: COLORS.primary };
    }
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontSize: FONT_SIZES.md,
      fontWeight: '600',
    };

    if (variant === 'outline') {
      return { ...baseStyle, color: COLORS.primary };
    }

    return { ...baseStyle, color: '#FFFFFF' };
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={handlePress}
      disabled={disabled || loading || isProcessing.current}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? COLORS.primary : '#FFFFFF'} />
      ) : (
        <Text style={[getTextStyle(), textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

