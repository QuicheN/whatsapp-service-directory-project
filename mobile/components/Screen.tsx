import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '@/lib/theme';

type ScreenProps = { children: ReactNode; background?: string; padding?: number };

/** Keeps content inside the safe areas and above the keyboard, and scrolls when text is large. */
export function Screen({
  children,
  background = colors.background,
  padding = spacing.screen,
}: ScreenProps) {
  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: background }]}>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ScrollView
          contentContainerStyle={[styles.content, { padding }]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, gap: spacing.gap },
});
