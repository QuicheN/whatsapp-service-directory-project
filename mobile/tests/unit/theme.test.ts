import { renderHook } from '@testing-library/react-native';
import { useFonts } from 'expo-font';
import { colors, fonts } from '@/lib/theme';
import { useAppFonts } from '@/lib/use-app-fonts';

jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

/** WCAG contrast ratio between two hex colors. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, blue] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

test.each([
  ['text on background', colors.text, colors.background],
  ['muted text on background', colors.mutedText, colors.background],
  ['white on green', colors.white, colors.green],
  ['text on amber', colors.text, colors.amber],
  ['text on amber tint', colors.text, colors.amberTint],
  ['green on background', colors.green, colors.background],
])('%s is readable', (_, foreground, background) => {
  expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
});

test('every font in the theme is loaded', async () => {
  mockUseFonts.mockReturnValue([false, null]);
  const { result } = await renderHook(() => useAppFonts());
  expect(result.current).toBe(false);
  expect(Object.keys(mockUseFonts.mock.calls[0][0]).sort()).toEqual(Object.values(fonts).sort());
});

test.each([
  ['fonts load', true, null],
  ['a font fails', false, new Error('broken font')],
])('the app shows text once %s', async (_, loaded, error) => {
  mockUseFonts.mockReturnValue([loaded, error]);
  const { result } = await renderHook(() => useAppFonts());
  expect(result.current).toBe(true);
});
