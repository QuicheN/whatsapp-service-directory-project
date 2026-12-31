import { Redirect } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, type TextInput, View } from 'react-native';
import { Bubble } from '@/components/Bubble';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Logo } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { useMembership, useSession } from '@/lib/session';
import { colors, fonts, textStyles } from '@/lib/theme';

type Destination = '/home' | '/share';

/** Screen 1. Members skip it. */
export default function Welcome() {
  const membership = useMembership();
  const { join } = useSession();
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [joiningFor, setJoiningFor] = useState<Destination | null>(null);
  const [destination, setDestination] = useState<Destination>('/home');
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);

  if (membership) return <Redirect href={destination} />;

  const submit = async (next: Destination) => {
    if (!code.trim()) {
      setProblem(
        next === '/share'
          ? 'Enter your community invite code first. Then you can share a group chat.'
          : 'Enter your community invite code.',
      );
      input.current?.focus();
      return;
    }
    setProblem(null);
    setJoiningFor(next);
    setDestination(next);
    try {
      await join(code);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Something went wrong.');
      setJoiningFor(null);
    }
  };

  return (
    <Screen background={colors.green} padding={24}>
      <View style={styles.brand}>
        <Logo size={150} on="green" decorative />
        <Text style={styles.name}>Porchlight</Text>
        <Text style={[textStyles.small, styles.centered]}>
          Neighbors helping neighbors · Maple Hollow
        </Text>
      </View>
      <Text accessibilityRole="header" style={[textStyles.title, styles.centered, styles.title]}>
        Find a pro your neighbors have actually used
      </Text>
      <Text style={[textStyles.body, styles.centered]}>
        Ratings come from neighbors’ reviews and shared group chats, with the evidence shown.
      </Text>
      <View style={styles.form}>
        {problem && (
          <Bubble from="contractor" announce>
            {problem}
          </Bubble>
        )}
        <Field
          ref={input}
          label="Community invite code"
          labelColor={colors.white}
          placeholder="e.g. MAPLE-42"
          value={code}
          onChangeText={setCode}
          onSubmitEditing={() => submit('/home')}
          editable={!joiningFor}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect={false}
          maxLength={100}
          returnKeyType="join"
        />
        <Button
          label="Join my community"
          variant="amber"
          onPress={() => submit('/home')}
          busy={joiningFor === '/home'}
          disabled={joiningFor === '/share'}
        />
        <Button
          label="Share a group chat"
          variant="light"
          onPress={() => submit('/share')}
          busy={joiningFor === '/share'}
          disabled={joiningFor === '/home'}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: 6, paddingTop: 8 },
  name: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 41, color: colors.white },
  centered: { textAlign: 'center', color: colors.white },
  title: { marginTop: 16 },
  form: { marginTop: 'auto', gap: 10 },
});
