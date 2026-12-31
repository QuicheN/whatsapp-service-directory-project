import type { ComponentProps } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts, textStyles } from '@/lib/theme';

type FieldProps = ComponentProps<typeof TextInput> & {
  label: string;
  /** Color of the label, for dark backgrounds. */
  labelColor?: string;
};

export function Field({ label, labelColor = colors.text, style, ...input }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={[textStyles.label, { color: labelColor }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.mutedText}
        style={[styles.input, input.multiline && styles.multiline, style]}
        {...input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 10 },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 14,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  multiline: { minHeight: 110, paddingVertical: 12, textAlignVertical: 'top' },
});
