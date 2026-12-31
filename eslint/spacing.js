import stylistic from '@stylistic/eslint-plugin';
import { blankLinesBetweenMembers } from './blankLinesBetweenMembers.js';

const VARIABLES = ['const', 'let'];

/** Statements that always stand apart from what's around them. */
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

/** Blank lines between groups of code. All of it is fixed by `pnpm lint --fix`. */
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
