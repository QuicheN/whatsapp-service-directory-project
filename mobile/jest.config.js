const { transform, transformIgnorePatterns, moduleNameMapper } = require('jest-expo/jest-preset');

/** @type {import('jest').Config} */
module.exports = {
  collectCoverageFrom: [
    'components/**/*.tsx',
    'app/**/*.{ts,tsx}',
    'lib/**/*.{ts,tsx}',
    'scripts/**/*.js',
  ],
  projects: [
    {
      displayName: 'unit',
      preset: 'jest-expo',
      testMatch: ['<rootDir>/tests/unit/**/*.test.{ts,tsx}'],
    },
    {
      // Plain Node: the React Native preset replaces fetch with a fake.
      displayName: 'integration',
      testEnvironment: 'node',
      transform,
      transformIgnorePatterns,
      moduleNameMapper,
      testMatch: ['<rootDir>/tests/integration/**/*.test.ts'],
    },
  ],
};
