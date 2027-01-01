import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { noHardcodedText } from './eslint/noHardcodedText.js';
import { spacing } from './eslint/spacing.js';

/** Folders that only have translated text. The rest is being moved over, and this becomes all of `apps/web`. */
const TRANSLATED = [
  'app/layout/**',
  'app/screens/**',
  'features/account-panel/**',
  'features/auth/**',
  'features/channel-list/**',
  'features/chat/**',
  'features/composer/**',
  'features/direct-messages/**',
  'features/events/**',
  'features/friends/**',
  'features/guild-list/**',
  'features/guilds/**',
  'features/language/**',
  'features/member-list/**',
  'features/messages/**',
  'features/forums/**',
  'features/pins/**',
  'features/search/**',
  'features/server-settings/**',
  'features/settings/**',
  'features/stages/**',
  'features/themes/**',
  'features/threads/**',
  'features/user-menu/**',
  'features/user-profile/**',
  'shared/**',
];

const CLIMBING_IMPORTS = {
  group: ['../*'],
  message: 'Use a path alias, like @/shared or @core.',
};

const UI_IMPORTS = {
  group: ['react', 'react-dom', 'react/*', 'react-dom/*', 'discord-mana'],
  message: 'The core runs without a UI.',
};

const restrictImports = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/release/**',
      '.cache/**',
      'packages/intl/src/generated/**',
      'packages/mana/slate/src/slate-react/**',
      'packages/mana/components/src/focus-layers/**',
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ['apps/**/*.{ts,tsx,mjs}', 'packages/**/*.{ts,tsx}'],
    plugins: { react, 'react-hooks': reactHooks },
    settings: { react: { version: '19.3' } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'func-style': ['error', 'expression'],
      'prefer-arrow-callback': 'error',
      'react/display-name': ['error', { checkContextObjects: true }],
      'react/jsx-key': 'error',
      'react/self-closing-comp': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },

  {
    // discord-mana keeps the spacing and imports it came with.
    ...spacing,
    files: [
      '*.js',
      'eslint/**/*.js',
      'apps/**/*.{ts,tsx,mjs}',
      'packages/{core,intl,settings,plugin-api}/**/*.{ts,tsx}',
    ],
    rules: { ...spacing.rules, ...restrictImports(CLIMBING_IMPORTS) },
  },

  {
    // Runs in Node, which doesn't know the aliases.
    files: ['packages/intl/build/**/*.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },

  {
    files: TRANSLATED.map((folder) => `apps/web/src/${folder}/*.{ts,tsx}`),
    ignores: ['**/samples.ts', '**/samples.tsx', '**/sampleEvents.ts'],
    plugins: { text: { rules: { 'no-hardcoded-text': noHardcodedText } } },
    rules: { 'text/no-hardcoded-text': 'error' },
  },

  {
    files: ['packages/core/**/*.ts'],
    rules: restrictImports(CLIMBING_IMPORTS, UI_IMPORTS),
  },

  {
    files: ['apps/web/src/**/*.{ts,tsx}', 'packages/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
  },

  {
    files: ['apps/desktop/**/*.{ts,mjs}', 'apps/web/build/**/*.ts', 'packages/intl/build/**/*.ts', 'apps/web/*.ts'],
    languageOptions: { globals: globals.node },
  },
);
