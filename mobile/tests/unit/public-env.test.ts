import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyPublicEnv, readPublicEnv } from '@/scripts/public-env';

let dir: string;
let envPath: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'porchlight-env-'));
  envPath = path.join(dir, '.env');
  fs.writeFileSync(envPath, 'EXPO_PUBLIC_A=one\nSUPABASE_SECRET_KEY=hidden\n');
});

afterEach(() => fs.rmSync(dir, { recursive: true }));

test('server secrets are left out', () => {
  expect(readPublicEnv(envPath)).toEqual({ EXPO_PUBLIC_A: 'one' });
});

test('a missing file gives no values', () => {
  expect(readPublicEnv(path.join(dir, 'absent'))).toEqual({});
});

test('values already in the environment are kept', () => {
  const target: Record<string, string> = { EXPO_PUBLIC_A: 'already set' };
  applyPublicEnv(envPath, target);
  expect(target).toEqual({ EXPO_PUBLIC_A: 'already set' });
});
