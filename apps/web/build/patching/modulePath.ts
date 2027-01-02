import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../../../..');

/** What plugins call the folders, like the imports in the code do. */
const FOLDERS: [RegExp, string][] = [
  [/^apps\/web\/src\/(?!dev\/|home\/|main\.tsx|fastConnect\.ts|features\/plugins\/patching\/)/, '@/'],
  [/^packages\/core\/src\//, '@core/'],
  [/^packages\/intl\/src\/(?!generated\/)/, '@intl/'],
  [/^packages\/settings\/src\//, '@settings/'],
  [/^packages\/mana\/([\w-]+)\/src\//, '@mana/$1/'],
];

/** Everything that `FOLDERS` can match, and more. */
export const SOURCES = [
  'apps/web/src/**/*.{ts,tsx}',
  'packages/{core,intl,settings}/src/**/*.{ts,tsx}',
  'packages/mana/*/src/**/*.{ts,tsx}',
];

const CODE_RE = /\.tsx?$/;

/** `apps/web/src/app/App.tsx` → `@/app/App`. Null for what plugins can't patch. */
export const getModulePath = (file: string) => {
  const relative = path.relative(ROOT, file).replaceAll('\\', '/');

  if (!CODE_RE.test(relative) || relative.endsWith('.d.ts')) {
    return null;
  }

  for (const [folder, name] of FOLDERS) {
    if (folder.test(relative)) {
      return relative.replace(folder, name).replace(CODE_RE, '');
    }
  }

  return null;
};
