import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import Home from '@/app/home';
import Welcome from '@/app/index';
import RootLayout from '@/app/_layout';
import ShareChat from '@/app/share';
import { joinCommunity, loadMembership, type Membership } from '@/lib/membership';

jest.mock('@/lib/config', () => ({ readConfig: jest.fn() }));
jest.mock('@/lib/secure-storage', () => ({ secureStorage: {} }));
jest.mock('@/lib/use-app-fonts', () => ({ useAppFonts: () => true }));
jest.mock('@/lib/supabase', () => ({
  createBackend: () => ({ auth: { startAutoRefresh: jest.fn(), stopAutoRefresh: jest.fn() } }),
}));
jest.mock('@/lib/membership', () => ({ joinCommunity: jest.fn(), loadMembership: jest.fn() }));

const load = jest.mocked(loadMembership);
const join = jest.mocked(joinCommunity);
const member: Membership = { community: { id: '1', name: 'Maple Hollow' }, role: 'member' };

const open = () =>
  renderRouter({ _layout: RootLayout, index: Welcome, home: Home, share: ShareChat });
const press = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));
const type = async (code: string) =>
  fireEvent.changeText(await screen.findByLabelText('Community invite code'), code);

beforeEach(() => {
  load.mockReset().mockResolvedValue(null);
  join.mockReset().mockResolvedValue(member);
});

test('someone new sees the welcome screen from the design', async () => {
  await open();
  expect(
    await screen.findByRole('header', { name: 'Find a pro your neighbors have actually used' }),
  ).toBeOnTheScreen();
  expect(screen.getByPlaceholderText('e.g. MAPLE-42')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Join my community' })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Share a group chat' })).toBeEnabled();
});

test('a right code opens the community', async () => {
  await open();
  await type('maple-42');
  await press('Join my community');
  expect(await screen.findByText('Maple Hollow')).toBeOnTheScreen();
  expect(join).toHaveBeenCalledWith(expect.anything(), 'maple-42');
  expect(screen).toHavePathname('/home');
});

test('a wrong code shows why and lets the person try again', async () => {
  join.mockRejectedValueOnce(new Error('That code didn’t work.'));
  await open();
  await type('nope');
  await press('Join my community');
  expect(await screen.findByText('That code didn’t work.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Join my community' })).toBeEnabled();
  expect(screen).toHavePathname('/');
});

test('sharing a chat asks for the invite code first', async () => {
  await open();
  await press('Share a group chat');
  expect(await screen.findByText(/invite code first/)).toBeOnTheScreen();
  expect(join).not.toHaveBeenCalled();
  expect(screen).toHavePathname('/');
});

test('sharing with a code joins, then goes straight to sharing', async () => {
  await open();
  await type('MAPLE-42');
  await press('Share a group chat');
  await waitFor(() => expect(screen).toHavePathname('/share'));
  await press('Back');
  await waitFor(() => expect(screen).toHavePathname('/home'));
});

test('a member skips the welcome screen and shares without a code', async () => {
  load.mockResolvedValue(member);
  await open();
  await waitFor(() => expect(screen).toHavePathname('/home'));
  await press('Share a group chat');
  await waitFor(() => expect(screen).toHavePathname('/share'));
  expect(join).not.toHaveBeenCalled();
});

test('a reviewer is told their role', async () => {
  load.mockResolvedValue({ ...member, role: 'reviewer' });
  await open();
  expect(await screen.findByText(/as a reviewer/)).toBeOnTheScreen();
});

test('someone who has not joined cannot open member screens', async () => {
  await renderRouter(
    { _layout: RootLayout, index: Welcome, home: Home, share: ShareChat },
    { initialUrl: '/share' },
  );
  expect(await screen.findByLabelText('Community invite code')).toBeOnTheScreen();
  expect(screen.queryByText('Uploading a chat is coming soon.')).not.toBeOnTheScreen();
});

test('a failed start explains itself and can be retried', async () => {
  load.mockRejectedValueOnce(new Error('Can’t reach Porchlight.')).mockResolvedValue(member);
  await open();
  expect(await screen.findByText('Can’t reach Porchlight.')).toBeOnTheScreen();
  await press('Try again');
  await waitFor(() => expect(screen).toHavePathname('/home'));
});

test('pressing Join with no code asks for it', async () => {
  await open();
  await press('Join my community');
  expect(await screen.findByText('Enter your community invite code.')).toBeOnTheScreen();
  expect(join).not.toHaveBeenCalled();
});
