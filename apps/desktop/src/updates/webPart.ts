import type { WebFile } from '@discord/updates';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { getFilesFolder, getWebListFile, getWebListsFolder } from './folders';

/** With the ending, because what kind of file it is comes from there. */
export const getStoredName = ({ path, sha256 }: WebFile) => `${sha256}${extname(path)}`;

export const getStoredFile = (file: WebFile) => join(getFilesFolder(), getStoredName(file));

export const readWebList = (release: number): WebFile[] | null => {
  try {
    return JSON.parse(readFileSync(getWebListFile(release), 'utf8')) as WebFile[];
  } catch {
    return null;
  }
};

/** The release can be used from here on, so its files have to be there before. */
export const saveWebList = async (release: number, files: WebFile[]) => {
  const unfinished = `${getWebListFile(release)}.part`;

  await mkdir(getWebListsFolder(), { recursive: true });
  await writeFile(unfinished, JSON.stringify(files));
  await rename(unfinished, getWebListFile(release));
};

export const getMissingFiles = (files: WebFile[]) => files.filter((file) => !existsSync(getStoredFile(file)));

export const hasWebPart = (release: number) => {
  const files = readWebList(release);

  return files !== null && getMissingFiles(files).length === 0;
};

/** Removes the web parts of other releases. */
export const keepWebParts = async (releases: number[]) => {
  const kept = releases.flatMap((release) => readWebList(release) ?? []);
  const keptFiles = new Set(kept.map(getStoredName));
  const keptLists = new Set(releases.map((release) => `${release}.json`));

  const clean = async (folder: string, names: Set<string>) => {
    const all = await readdir(folder).catch((): string[] => []);

    for (const name of all.filter((entry) => !names.has(entry))) {
      await rm(join(folder, name), { force: true });
    }
  };

  await clean(getWebListsFolder(), keptLists);
  await clean(getFilesFolder(), keptFiles);
};

/** Where the files of the page are. Null while it's the web part that came with the app. */
let served: Map<string, string> | null = null;

/** The page has to load again after this. */
export const serveWebPart = (release: number) => {
  const files = readWebList(release);

  served = files && new Map(files.map((file) => [file.path, getStoredFile(file)]));
};

/** Undefined when there's no such file, and null without a downloaded web part. */
export const findWebFile = (path: string) => served && served.get(path);
