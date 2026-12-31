import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { useMembership } from '@/lib/session';
import { textStyles } from '@/lib/theme';

/** Placeholder until the directory (screen 5) is built in step 12. */
export default function Home() {
  const membership = useMembership();
  if (!membership) return null;
  return (
    <Screen>
      <TopBar title={membership.community.name} />
      <Text accessibilityRole="header" style={textStyles.title}>
        You’re in
      </Text>
      <Text style={textStyles.body}>
        {membership.role === 'reviewer'
          ? `You joined ${membership.community.name} as a reviewer.`
          : `You joined ${membership.community.name}.`}{' '}
        The directory is coming soon.
      </Text>
      <View style={styles.bottom}>
        <Button label="Share a group chat" onPress={() => router.push('/share')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ bottom: { marginTop: 'auto' } });
