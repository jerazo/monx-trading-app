/**
 * iOS Human Interface Guidelines Spacing System
 * Based on Apple's layout and spacing guidelines
 */

export const Spacing = {
  // Base spacing unit (4px grid)
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,

  // Screen margins (HIG recommends 16-20pt margins)
  screenPadding: 16,
  
  // Content insets
  contentInset: {
    horizontal: 16,
    vertical: 16,
  },

  // List item spacing
  listItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 1, // For separator lines
  },

  // Button spacing
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44, // Minimum touch target
  },

  // Form spacing
  form: {
    inputPadding: 12,
    fieldSpacing: 16,
    sectionSpacing: 32,
  },

  // Navigation spacing
  navigation: {
    tabBarHeight: 49, // Standard iOS tab bar height
    titleBarHeight: 44, // Standard navigation bar height
  },

  // Corner radius following HIG
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  }
};

export type SpacingKey = keyof typeof Spacing;
