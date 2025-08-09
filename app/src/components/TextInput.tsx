import React from 'react';
import { TextInput as RNTextInput, TextInputProps, View, Text } from 'react-native';
import { Colors } from '../design/colors';
import { Typography } from '../design/typography';
import { Spacing } from '../design/spacing';

interface CustomTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
  variant?: 'default' | 'search';
}

export function TextInput({
  label,
  error,
  variant = 'default',
  style,
  ...props
}: CustomTextInputProps) {
  const getInputStyle = () => {
    const baseStyle = {
      fontSize: Typography.body.fontSize,
      lineHeight: Typography.body.lineHeight,
      color: Colors.label,
      paddingVertical: Spacing.form.inputPadding,
      paddingHorizontal: Spacing.form.inputPadding,
      borderRadius: Spacing.radius.md,
      minHeight: Spacing.button.minHeight,
    };

    const variantStyles = {
      default: {
        backgroundColor: Colors.tertiarySystemFill,
        borderWidth: 1,
        borderColor: error ? Colors.systemRed : Colors.systemGray4,
      },
      search: {
        backgroundColor: Colors.systemGray6,
        borderWidth: 0,
        borderRadius: Spacing.radius.lg,
      },
    };

    return {
      ...baseStyle,
      ...variantStyles[variant],
    };
  };

  return (
    <View>
      {label && (
        <Text style={[
          Typography.subheadline,
          { 
            color: Colors.label,
            fontWeight: Typography.weights.medium,
            marginBottom: Spacing.xs,
          }
        ]}>
          {label}
        </Text>
      )}
      <RNTextInput
        style={[getInputStyle(), style]}
        placeholderTextColor={Colors.tertiaryLabel}
        selectionColor={Colors.systemBlue}
        {...props}
      />
      {error && (
        <Text style={[
          Typography.caption1,
          { 
            color: Colors.systemRed,
            marginTop: Spacing.xs,
          }
        ]}>
          {error}
        </Text>
      )}
    </View>
  );
}
