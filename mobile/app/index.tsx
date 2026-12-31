import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { checkBackend } from '@/lib/backend';
import { readConfig } from '@/lib/config';
import { pickChatExport } from '@/lib/pick-chat-export';

type Result = { ok: boolean; message: string } | null;

const failure = (error: unknown): Result => ({
  ok: false,
  message: error instanceof Error ? error.message : 'Something went wrong.',
});

async function testConnection(): Promise<Result> {
  await checkBackend(readConfig());
  return { ok: true, message: 'Connected to the backend.' };
}

async function testFile(): Promise<Result> {
  const chat = await pickChatExport();
  if (!chat) return null;
  const lines = chat.text.split('\n').filter((line) => line.trim()).length;
  return { ok: true, message: `Read ${lines} lines from ${chat.name}.` };
}

/** Temporary setup check, replaced by the welcome screen. */
export default function SetupCheck() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          Porchlight
        </Text>
        <Check label="Check connection" run={testConnection} />
        <Check label="Choose file" run={testFile} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Check({ label, run }: { label: string; run: () => Promise<Result> }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const onPress = async () => {
    setBusy(true);
    setResult(null);
    setResult(await run().catch(failure));
    setBusy(false);
  };

  return (
    <View style={styles.check}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: busy }}
        disabled={busy}
        onPress={onPress}
        style={[styles.button, busy && styles.busy]}
      >
        <Text style={styles.buttonText}>{busy ? 'Working…' : label}</Text>
      </Pressable>
      {result && (
        <Text accessibilityLiveRegion="polite" style={styles.result}>
          {result.ok ? 'Passed: ' : 'Failed: '}
          {result.message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F7F4' },
  content: { padding: 20, gap: 24 },
  title: { fontSize: 28, fontWeight: '600', color: '#17211B' },
  check: { gap: 8 },
  button: {
    minHeight: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1F6B4A',
  },
  busy: { opacity: 0.6 },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  result: { fontSize: 16, lineHeight: 24, color: '#17211B' },
});
