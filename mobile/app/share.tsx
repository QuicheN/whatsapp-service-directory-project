import { router } from 'expo-router';
import { Text } from 'react-native';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { textStyles } from '@/lib/theme';

/** Placeholder until uploading (screen 2) is built in step 4. */
export default function ShareChat() {
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  return (
    <Screen>
      <TopBar onBack={back} />
      <Text accessibilityRole="header" style={textStyles.title}>
        Share a group chat
      </Text>
      <Text style={textStyles.body}>Uploading a chat is coming soon.</Text>
    </Screen>
  );
}
