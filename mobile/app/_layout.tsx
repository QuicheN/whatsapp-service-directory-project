import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SplashArt } from '@/components/SplashArt';
import { SessionProvider, useSession } from '@/lib/session';
import { colors } from '@/lib/theme';
import { useAppFonts } from '@/lib/use-app-fonts';

export default function RootLayout() {
  return (
    <SessionProvider>
      <Screens />
    </SessionProvider>
  );
}

function Screens() {
  const fontsReady = useAppFonts();
  const { status, retry } = useSession();

  if (!fontsReady || status.state !== 'ready') {
    const problem =
      status.state === 'failed' ? { message: status.message, onRetry: retry } : undefined;
    return (
      <>
        <StatusBar style="light" />
        <SplashArt showText={fontsReady} problem={problem} />
      </>
    );
  }
  return (
    <>
      <StatusBar style={status.membership ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Protected guard={status.membership !== null}>
          <Stack.Screen name="home" />
          <Stack.Screen name="share" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
