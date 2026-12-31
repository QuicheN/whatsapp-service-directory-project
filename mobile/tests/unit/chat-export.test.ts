import { strToU8, zipSync } from 'fflate';
import { ChatExportError, MAX_FILE_BYTES, MAX_TEXT_BYTES, readChatExport } from '@/lib/chat-export';

const chat = 'Ana: Luis fixed our sink 👍';

test('plain text is returned as is', () => {
  expect(readChatExport(strToU8(chat))).toBe(chat);
});

test('chat text is taken from a zip and media is ignored', () => {
  const zip = zipSync({ '_chat.txt': strToU8(chat), 'photo.jpg': strToU8('image') });
  expect(readChatExport(zip)).toBe(chat);
});

test.each([
  ['no chat', { 'photo.jpg': strToU8('image') }, /no chat/],
  ['several text files', { 'a.txt': strToU8('a'), 'b.txt': strToU8('b') }, /more than one/],
])('a zip with %s is rejected', (_, files, message) => {
  expect(() => readChatExport(zipSync(files))).toThrow(message);
});

test('a damaged zip is rejected', () => {
  const zip = zipSync({ '_chat.txt': strToU8(chat) });
  const read = () => readChatExport(zip.slice(0, zip.length / 2));
  expect(read).toThrow(ChatExportError);
  expect(read).toThrow(/damaged/);
});

test('text that would unpack past the limit is rejected', () => {
  const zip = zipSync({ '_chat.txt': new Uint8Array(MAX_TEXT_BYTES + 1) });
  expect(zip.length).toBeLessThan(MAX_TEXT_BYTES);
  expect(() => readChatExport(zip)).toThrow(/too large/);
});

test.each([MAX_TEXT_BYTES + 1, MAX_FILE_BYTES + 1])('a file of %i bytes is rejected', (size) => {
  expect(() => readChatExport(new Uint8Array(size))).toThrow(/too large/);
});
