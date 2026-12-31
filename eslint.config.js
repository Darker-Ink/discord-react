import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { spacing } from './eslint/spacing.js';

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
    files: ['*.js', 'eslint/**/*.js', 'apps/**/*.{ts,tsx,mjs}', 'packages/{core,settings,plugin-api}/**/*.ts'],
    rules: { ...spacing.rules, ...restrictImports(CLIMBING_IMPORTS) },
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
    files: ['apps/desktop/**/*.{ts,mjs}', 'apps/web/build/**/*.ts', 'apps/web/*.ts'],
    languageOptions: { globals: globals.node },
  },
);
