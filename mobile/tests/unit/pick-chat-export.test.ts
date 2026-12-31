import * as DocumentPicker from 'expo-document-picker';
import { strToU8 } from 'fflate';
import { MAX_FILE_BYTES } from '@/lib/chat-export';
import { pickChatExport } from '@/lib/pick-chat-export';

const mockFile = { size: 5, exists: true, bytes: jest.fn(), delete: jest.fn() };

jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-file-system', () => ({ File: jest.fn(() => mockFile) }));

const picker = jest.mocked(DocumentPicker.getDocumentAsync);

beforeEach(() => {
  jest.clearAllMocks();
  mockFile.size = 5;
  mockFile.bytes.mockResolvedValue(strToU8('hello'));
  picker.mockResolvedValue({
    canceled: false,
    assets: [{ name: 'chat.txt', uri: 'file:///cache/chat.txt', lastModified: 0 }],
  });
});

test('the picked file is read and its temporary copy deleted', async () => {
  await expect(pickChatExport()).resolves.toEqual({ name: 'chat.txt', text: 'hello' });
  expect(mockFile.delete).toHaveBeenCalledTimes(1);
});

test('cancelling returns nothing', async () => {
  picker.mockResolvedValue({ canceled: true, assets: null });
  await expect(pickChatExport()).resolves.toBeNull();
});

test('the temporary copy is deleted when reading fails', async () => {
  mockFile.bytes.mockRejectedValue(new Error('unreadable'));
  await expect(pickChatExport()).rejects.toThrow('unreadable');
  expect(mockFile.delete).toHaveBeenCalledTimes(1);
});

test('an oversized file is rejected without being read, and deleted', async () => {
  mockFile.size = MAX_FILE_BYTES + 1;
  await expect(pickChatExport()).rejects.toThrow(/too large/);
  expect(mockFile.bytes).not.toHaveBeenCalled();
  expect(mockFile.delete).toHaveBeenCalledTimes(1);
});
