/**
 * Design System combining Apple HIG principles
 * Export all design tokens for easy importing
 */

import { Colors } from './colors';
import { Typography } from './typography';
import { Spacing } from './spacing';

export { Colors, Typography, Spacing };

// Common style combinations following HIG
export const HIG = {
  // Common text styles with semantic colors
  text: {
    title: {
      ...Typography.title1,
      color: Colors.label,
    },
    headline: {
      ...Typography.headline,
      color: Colors.label,
    },
    body: {
      ...Typography.body,
      color: Colors.label,
    },
    secondary: {
      ...Typography.body,
      color: Colors.secondaryLabel,
    },
    caption: {
      ...Typography.caption1,
      color: Colors.tertiaryLabel,
    },
  },

  // Common container styles
  containers: {
    screen: {
      flex: 1,
      backgroundColor: Colors.systemBackground,
    },
    card: {
      backgroundColor: Colors.secondarySystemBackground,
      borderRadius: Spacing.radius.md,
      padding: Spacing.md,
    },
    listItem: {
      backgroundColor: Colors.systemBackground,
      paddingVertical: Spacing.listItem.paddingVertical,
      paddingHorizontal: Spacing.listItem.paddingHorizontal,
      borderBottomWidth: 0.5,
      borderBottomColor: Colors.separator,
    },
  },

  // Shadow styles following HIG
  shadows: {
    small: {
      shadowColor: Colors.label,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.18,
      shadowRadius: 1.0,
      elevation: 1,
    },
    medium: {
      shadowColor: Colors.label,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
  },
};
