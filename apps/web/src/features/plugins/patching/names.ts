import { getModuleId } from './moduleId';
import { readAll, type Place } from './registry';

/** Something that plugins can patch. */
export interface PatchName {
  /** Like `@/features/messages/components/Message`. */
  path: string;

  name: string;
}

type NamesByPath = Record<string, string[]>;

const MAX_SHOWN = 5;

let all: NamesByPath = {};

/** Only plugins need the list, and it's large. */
export const loadNames = async () => {
  ({ default: all } = await import('virtual:patch-names'));
};

const list = (isWanted: (path: string, name: string) => boolean): PatchName[] => {
  return Object.entries(all).flatMap(([path, names]) =>
    names.filter((name) => isWanted(path, name)).map((name) => ({ path, name })),
  );
};

const isIn = (path: string, folder: string) => path === folder || path.startsWith(`${folder.replace(/\/$/, '')}/`);

const describe = (found: PatchName[]) => {
  const shown = found.slice(0, MAX_SHOWN).map(({ path, name }) => `${name} in ${path}`);

  return [...shown, found.length > MAX_SHOWN && `${found.length - MAX_SHOWN} more`].filter(Boolean).join(', ');
};

/** What has all these words in its path or name, for who writes a plugin. */
export const findNames = (text: string): PatchName[] => {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);

  return list((path, name) => {
    const full = `${path} ${name}`.toLowerCase();

    return words.every((word) => full.includes(word));
  });
};

const isSimilar = (first: string, second: string) => {
  const [a, b] = [first.toLowerCase(), second.toLowerCase()];

  return a.includes(b) || b.includes(a);
};

const findOne = (path: string, name: string): PatchName => {
  const found = list((other, otherName) => otherName === name && isIn(other, path));

  if (found.length === 1) {
    return found[0];
  }

  if (found.length > 1) {
    throw new Error(`There's more than one ${name} in ${path}: ${describe(found)}.`);
  }

  const elsewhere = list((_, otherName) => otherName === name);

  // The code moves more often than its names change.
  if (elsewhere.length === 1) {
    console.warn(`${name} isn't in ${path} anymore, but in ${elsewhere[0].path}. The plugin should use that.`);

    return elsewhere[0];
  }

  const similar = elsewhere.length
    ? elsewhere
    : list((other, otherName) => isSimilar(otherName, name) && isIn(other, path));

  throw new Error(`There's no ${name} in ${path}.${similar.length ? ` Maybe it's ${describe(similar)}.` : ''}`);
};

/** `path` can be a folder too, as long as only one file in it has the name. Throws when it isn't there. */
export const findPlace = (path: string, name: string): Place => {
  const found = findOne(path, name);

  return { id: getModuleId(found.path), name, index: all[found.path].indexOf(name) };
};

/** Null when it isn't the value of anything at the top level of a module. */
export const findNameOf = (value: unknown): PatchName | null => {
  for (const entry of readAll()) {
    if (entry.value === value) {
      const path = Object.keys(all).find((other) => getModuleId(other) === entry.id);

      return path ? { path, name: entry.name ?? all[path][entry.index] } : null;
    }
  }

  return null;
};
