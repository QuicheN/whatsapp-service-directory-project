import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/lib/theme';
import { Button } from './Button';
import { Logo } from './Logo';

type SplashArtProps = {
  /** Hide the words until their fonts have loaded. */
  showText?: boolean;
  problem?: { message: string; onRetry: () => void };
};

/** Expo Go shows its own splash screen, so the app shows this while it starts. */
export function SplashArt({ showText = true, problem }: SplashArtProps) {
  return (
    <View style={styles.screen}>
      <Logo size={202} on="green" />
      {showText && (
        <>
          <Text style={styles.name}>Porchlight</Text>
          <Text style={styles.words}>
            {problem ? problem.message : 'Neighbors helping neighbors'}
          </Text>
          {problem && <Button label="Try again" variant="light" onPress={problem.onRetry} />}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    padding: 24,
    backgroundColor: colors.green,
  },
  name: { fontFamily: fonts.heading, fontSize: 44, lineHeight: 48, color: colors.white },
  words: { fontFamily: fonts.body, fontSize: 17, color: colors.white, textAlign: 'center' },
});
