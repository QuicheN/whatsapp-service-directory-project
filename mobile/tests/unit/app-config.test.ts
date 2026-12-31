import fs from 'node:fs';
import path from 'node:path';
import app from '@/app.json';
import { colors } from '@/lib/theme';

const root = path.resolve(__dirname, '../..');
const splash = app.expo.plugins.find((plugin) => plugin[0] === 'expo-splash-screen')?.[1] as {
  image: string;
  backgroundColor: string;
};
const { adaptiveIcon } = app.expo.android;

test.each([
  ['app icon', app.expo.icon],
  ['Android icon', adaptiveIcon.foregroundImage],
  ['splash image', splash.image],
])('the %s is a 1024-pixel square PNG', (_, file) => {
  const png = fs.readFileSync(path.join(root, file));
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1024, 1024]);
});

test('the splash and Android icon use the brand green', () => {
  expect([splash.backgroundColor, adaptiveIcon.backgroundColor]).toEqual([
    colors.green,
    colors.green,
  ]);
});
