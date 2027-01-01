// Part of `pnpm typecheck`: two CSS files with the same name would stop the app from starting.
import { globSync } from 'node:fs';
import path from 'node:path';
import { findSharedNames } from './classNames.ts';

const ROOT = path.resolve(import.meta.dirname, '../../..');

const files = globSync(['apps/web/src/**/*.module.css', 'packages/mana/*/src/**/*.module.css'], {
  cwd: ROOT,
  exclude: (name) => name === 'node_modules',
});

const problems = findSharedNames(files.map((file) => path.resolve(ROOT, file)));

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
