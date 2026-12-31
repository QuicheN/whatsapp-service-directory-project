import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, textStyles, TOUCH_TARGET } from '@/lib/theme';
import { Logo } from './Logo';

/** Pass onBack for a Back link, or title for a name such as the community's. */
type TopBarProps = { onBack: () => void; title?: never } | { title: string; onBack?: never };

export function TopBar({ onBack, title }: TopBarProps) {
  return (
    <View style={styles.bar}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={styles.back}
        >
          <Text style={[textStyles.label, { color: colors.green }]}>‹ Back</Text>
        </Pressable>
      ) : (
        <Text style={[textStyles.label, styles.title]}>{title}</Text>
      )}
      <View style={styles.brand}>
        <Logo size={34} decorative />
        <Text style={styles.name}>Porchlight</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  back: { minHeight: TOUCH_TARGET, minWidth: TOUCH_TARGET, justifyContent: 'center' },
  title: { flexShrink: 1 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontFamily: fonts.heading, fontSize: 17, color: colors.green },
});
