import stylistic from '@stylistic/eslint-plugin';
import { blankLinesBetweenMembers } from './blankLinesBetweenMembers.js';

const VARIABLES = ['const', 'let'];

/** These always get a blank line before and after. */
const SEPARATE = [
  'block-like',
  'class',
  'enum',
  'export',
  'function',
  'interface',
  'multiline-const',
  'multiline-expression',
  'multiline-let',
  'return',
  'throw',
  'type',
];

/** `pnpm lint --fix` fixes all of these. */
export const spacing = {
  plugins: {
    '@stylistic': stylistic,
    local: { rules: { 'blank-lines-between-members': blankLinesBetweenMembers } },
  },
  rules: {
    '@stylistic/padding-line-between-statements': [
      'error',
      { blankLine: 'always', prev: 'import', next: '*' },
      { blankLine: 'any', prev: 'import', next: 'import' },
      { blankLine: 'always', prev: VARIABLES, next: '*' },
      { blankLine: 'any', prev: VARIABLES, next: VARIABLES },
      { blankLine: 'always', prev: SEPARATE, next: '*' },
      { blankLine: 'always', prev: '*', next: SEPARATE },
      { blankLine: 'any', prev: 'singleline-export', next: 'singleline-export' },
      { blankLine: 'always', prev: ['case', 'default'], next: '*' },
    ],
    '@stylistic/jsx-newline': ['error', { prevent: true, allowMultilines: true }],
    '@stylistic/lines-between-class-members': 'error',
    curly: ['error', 'all'],
    'local/blank-lines-between-members': 'error',
  },
};
