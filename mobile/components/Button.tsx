import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '@/lib/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** "light" is the outlined button for green backgrounds. */
  variant?: 'primary' | 'ghost' | 'amber' | 'light';
  icon?: ReactNode;
  disabled?: boolean;
  /** Shows a spinner and blocks presses while work is under way. */
  busy?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  busy = false,
}: ButtonProps) {
  const { box, pressed: pressedColor, text } = VARIANTS[variant];
  const blocked = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: blocked, busy }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        box,
        pressed && { backgroundColor: pressedColor },
        disabled && styles.disabled,
      ]}
    >
      {busy ? <ActivityIndicator color={text} /> : icon}
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </Pressable>
  );
}

const VARIANTS = {
  primary: {
    box: { backgroundColor: colors.green, borderColor: colors.green },
    pressed: colors.greenPressed,
    text: colors.white,
  },
  ghost: {
    box: { backgroundColor: colors.surface, borderColor: colors.green },
    pressed: colors.background,
    text: colors.green,
  },
  amber: {
    box: { backgroundColor: colors.amber, borderColor: colors.amber },
    pressed: colors.amberTint,
    text: colors.text,
  },
  light: {
    box: { backgroundColor: 'transparent', borderColor: colors.white },
    pressed: colors.greenPressed,
    text: colors.white,
  },
} as const;

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  disabled: { opacity: 0.5 },
  label: { fontFamily: fonts.bodyStrong, fontSize: 16, textAlign: 'center', flexShrink: 1 },
});
