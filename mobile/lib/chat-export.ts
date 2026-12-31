import { strFromU8, unzipSync } from 'fflate';

export class ChatExportError extends Error {}

export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_TEXT_BYTES = 10 * 1024 * 1024;

const TOO_LARGE = 'This file is too large. Export the chat again and choose "Without media".';

const isZip = (bytes: Uint8Array) =>
  bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;

const isChatText = (path: string) => path.toLowerCase().endsWith('.txt');

/** Returns the chat text from a WhatsApp export. Photos and other files are never unpacked. */
export function readChatExport(bytes: Uint8Array): string {
  if (bytes.length > MAX_FILE_BYTES) throw new ChatExportError(TOO_LARGE);
  if (!isZip(bytes)) {
    if (bytes.length > MAX_TEXT_BYTES) throw new ChatExportError(TOO_LARGE);
    return strFromU8(bytes);
  }

  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, {
      filter: ({ name, originalSize }) => {
        if (!isChatText(name)) return false;
        if (originalSize > MAX_TEXT_BYTES) throw new ChatExportError(TOO_LARGE);
        return true;
      },
    });
  } catch (error) {
    if (error instanceof ChatExportError) throw error;
    throw new ChatExportError('This zip file is damaged. Export the chat again.');
  }

  const chats = Object.values(files);
  if (chats.length !== 1) {
    throw new ChatExportError(
      chats.length === 0
        ? 'There is no chat in this zip file. Choose the file that WhatsApp exported.'
        : 'This zip file holds more than one text file. Choose the file that WhatsApp exported.',
    );
  }
  return strFromU8(chats[0]);
}
