import { fireEvent, render, screen } from '@testing-library/react-native';
import SetupCheck from '@/app/index';
import { checkBackend } from '@/lib/backend';
import { pickChatExport } from '@/lib/pick-chat-export';

jest.mock('@/lib/config', () => ({ readConfig: jest.fn() }));
jest.mock('@/lib/backend', () => ({ checkBackend: jest.fn() }));
jest.mock('@/lib/pick-chat-export', () => ({ pickChatExport: jest.fn() }));

const backend = jest.mocked(checkBackend);
const picker = jest.mocked(pickChatExport);

const press = async (name: string) => {
  await render(<SetupCheck />);
  await fireEvent.press(screen.getByRole('button', { name }));
};

test('a working connection is reported', async () => {
  backend.mockResolvedValue();
  await press('Check connection');
  expect(await screen.findByText('Passed: Connected to the backend.')).toBeOnTheScreen();
});

test('a failed connection shows why', async () => {
  backend.mockRejectedValue(new Error('No answer.'));
  await press('Check connection');
  expect(await screen.findByText('Failed: No answer.')).toBeOnTheScreen();
});

test('a picked file shows its line count but not its text', async () => {
  picker.mockResolvedValue({ name: 'chat.zip', text: 'private one\n\nprivate two\n' });
  await press('Choose file');
  expect(await screen.findByText('Passed: Read 2 lines from chat.zip.')).toBeOnTheScreen();
  expect(screen.queryByText(/private/)).not.toBeOnTheScreen();
});

test('cancelling the picker shows no result', async () => {
  picker.mockResolvedValue(null);
  await press('Choose file');
  expect(await screen.findByRole('button', { name: 'Choose file' })).toBeEnabled();
  expect(screen.queryByText(/Passed|Failed/)).not.toBeOnTheScreen();
});
