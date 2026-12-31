import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, textStyles } from '@/lib/theme';

type BubbleProps = {
  /** "neighbor" is white; "contractor" is amber, also used for notes. */
  from?: 'neighbor' | 'contractor';
  title?: string;
  /** Has a screen reader announce the bubble when it appears. */
  announce?: boolean;
  children?: ReactNode;
};

/** Text children get the standard bubble text style. */
export function Bubble({ from = 'neighbor', title, announce, children }: BubbleProps) {
  return (
    <View
      accessibilityLiveRegion={announce ? 'polite' : undefined}
      style={[styles.bubble, from === 'neighbor' ? styles.neighbor : styles.contractor]}
    >
      {title && <Text style={textStyles.heading}>{title}</Text>}
      {typeof children === 'string' ? (
        <Text style={[textStyles.small, from === 'contractor' && styles.contractorText]}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { padding: 14, gap: 6, borderWidth: 1, borderRadius: 18 },
  neighbor: {
    backgroundColor: colors.surface,
    borderColor: colors.cardBorder,
    borderBottomLeftRadius: 4,
  },
  contractor: {
    backgroundColor: colors.amberTint,
    borderColor: colors.amber,
    borderBottomRightRadius: 4,
  },
  contractorText: { color: colors.text },
});
