import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { Colors } from '../design/colors';
import { Typography } from '../design/typography';
import { Spacing } from '../design/spacing';

type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'plain';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
}: ButtonProps) {
  const getButtonStyle = () => {
    const baseStyle = {
      borderRadius: Spacing.radius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      flexDirection: 'row' as const,
      opacity: disabled ? 0.4 : 1,
    };

    const sizeStyles = {
      small: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        minHeight: 32,
      },
      medium: {
        paddingVertical: Spacing.button.paddingVertical,
        paddingHorizontal: Spacing.button.paddingHorizontal,
        minHeight: Spacing.button.minHeight,
      },
      large: {
        paddingVertical: 16,
        paddingHorizontal: 24,
        minHeight: 50,
      },
    };

    const variantStyles = {
      primary: {
        backgroundColor: Colors.systemBlue,
      },
      secondary: {
        backgroundColor: Colors.secondarySystemFill,
        borderWidth: 1,
        borderColor: Colors.systemGray3,
      },
      destructive: {
        backgroundColor: Colors.systemRed,
      },
      plain: {
        backgroundColor: 'transparent',
      },
    };

    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant],
      ...(fullWidth && { width: '100%' }),
    };
  };

  const getTextStyle = () => {
    const baseTextStyle = {
      fontWeight: Typography.weights.semibold,
    };

    const sizeTextStyles = {
      small: Typography.caption1,
      medium: Typography.body,
      large: Typography.headline,
    };

    const variantTextStyles = {
      primary: { color: Colors.systemBackground },
      secondary: { color: Colors.systemBlue },
      destructive: { color: Colors.systemBackground },
      plain: { color: Colors.systemBlue },
    };

    return {
      ...baseTextStyle,
      ...sizeTextStyles[size],
      ...variantTextStyles[variant],
    };
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading && (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' || variant === 'destructive' ? Colors.systemBackground : Colors.systemBlue}
          style={{ marginRight: 8 }}
        />
      )}
      <Text style={getTextStyle()}>{title}</Text>
    </TouchableOpacity>
  );
}
