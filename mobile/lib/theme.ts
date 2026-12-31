import { StyleSheet } from 'react-native';

export const colors = {
  green: '#1F6B4A',
  greenPressed: '#134530',
  amber: '#E9A23B',
  amberTint: '#FCF1DC',
  background: '#F6F7F4',
  surface: '#FFFFFF',
  text: '#17211B',
  mutedText: '#46534B',
  cardBorder: '#D5DBD5',
  inputBorder: '#8A958D',
  white: '#FFFFFF',
} as const;

/** Each weight is its own font, so set fontFamily and leave fontWeight alone. */
export const fonts = {
  heading: 'SpaceGrotesk_600SemiBold',
  body: 'Inter_400Regular',
  bodyStrong: 'Inter_600SemiBold',
} as const;

export const spacing = { screen: 20, gap: 14 } as const;

/** Smallest comfortable touch target, in points. */
export const TOUCH_TARGET = 44;

export const textStyles = StyleSheet.create({
  title: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34, color: colors.text },
  heading: { fontFamily: fonts.bodyStrong, fontSize: 15, lineHeight: 21, color: colors.text },
  label: { fontFamily: fonts.bodyStrong, fontSize: 14, lineHeight: 20, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22.5, color: colors.mutedText },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.mutedText },
});
