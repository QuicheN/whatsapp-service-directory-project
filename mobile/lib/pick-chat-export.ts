import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { ChatExportError, MAX_FILE_BYTES, readChatExport } from './chat-export';

export type PickedChat = { name: string; text: string };

const TYPES = ['application/zip', 'application/x-zip-compressed', 'text/plain'];

/** Opens the system file picker. Returns null if the user cancels. */
export async function pickChatExport(): Promise<PickedChat | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: TYPES, copyToCacheDirectory: true });
  if (result.canceled) return null;

  const [asset] = result.assets;
  const copy = new File(asset.uri);
  try {
    if (copy.size > MAX_FILE_BYTES) {
      throw new ChatExportError(
        'This file is too large. Export the chat again and choose "Without media".',
      );
    }
    return { name: asset.name, text: readChatExport(await copy.bytes()) };
  } finally {
    if (copy.exists) copy.delete();
  }
}
