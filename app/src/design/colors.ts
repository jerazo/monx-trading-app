/**
 * iOS Human Interface Guidelines Color System
 * Based on Apple's semantic color guidelines
 */

export const Colors = {
  // System Colors (iOS Dynamic Colors)
  systemBlue: '#007AFF',
  systemGreen: '#34C759',
  systemIndigo: '#5856D6',
  systemOrange: '#FF9500',
  systemPink: '#FF2D92',
  systemPurple: '#AF52DE',
  systemRed: '#FF3B30',
  systemTeal: '#5AC8FA',
  systemYellow: '#FFCC00',

  // Gray Colors
  systemGray: '#8E8E93',
  systemGray2: '#AEAEB2',
  systemGray3: '#C7C7CC',
  systemGray4: '#D1D1D6',
  systemGray5: '#E5E5EA',
  systemGray6: '#F2F2F7',

  // Label Colors (Text)
  label: '#000000',
  secondaryLabel: '#3C3C43',
  tertiaryLabel: '#3C3C4399', // 60% opacity
  quaternaryLabel: '#3C3C432E', // 18% opacity

  // Fill Colors
  systemFill: '#78788033', // 20% opacity
  secondarySystemFill: '#78788028', // 16% opacity
  tertiarySystemFill: '#7676801E', // 12% opacity
  quaternarySystemFill: '#74748014', // 8% opacity

  // Background Colors
  systemBackground: '#FFFFFF',
  secondarySystemBackground: '#F2F2F7',
  tertiarySystemBackground: '#FFFFFF',

  // Grouped Background Colors
  systemGroupedBackground: '#F2F2F7',
  secondarySystemGroupedBackground: '#FFFFFF',
  tertiarySystemGroupedBackground: '#F2F2F7',

  // Separator Colors
  separator: '#3C3C434C', // 30% opacity
  opaqueSeparator: '#C6C6C8',

  // Link Color
  link: '#007AFF',

  // Trading App Specific Colors
  trading: {
    primary: '#007AFF', // System Blue
    success: '#34C759', // System Green
    warning: '#FF9500', // System Orange
    danger: '#FF3B30', // System Red
    new: '#5856D6', // System Indigo
    preloved: '#AF52DE', // System Purple
  }
};

export type ColorKey = keyof typeof Colors;
