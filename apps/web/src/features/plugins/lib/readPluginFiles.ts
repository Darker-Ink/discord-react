import type { PluginFile } from '@discord/core';
import { t } from '@discord/i18n';
import type { InstallResult } from './manager';
import { PluginError } from './PluginError';

/** Something that plugins can come from. */
export type PluginSource = File | FileSystemDirectoryEntry;

export interface PluginFiles {
  files: PluginFile[];
  refused: InstallResult[];
}

/** A file of a folder or zip that isn't read yet. */
interface PackedFile {
  path: string;
  read: () => Promise<string>;
}

const BUILD_FOLDER = 'dist/';

/** A Mac puts these in zips. */
const MAC_FOLDER = '__MACOSX/';

const isScript = (name: string) => name.toLowerCase().endsWith('.js');

const isZip = ({ name }: File) => name.toLowerCase().endsWith('.zip');

const getFileName = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/** Zips often have everything in one folder. */
const withoutOuterFolder = (files: PackedFile[]) => {
  const outer = files[0]?.path.match(/^[^/]+\//)?.[0];

  return outer && outer !== BUILD_FOLDER && files.every(({ path }) => path.startsWith(outer))
    ? files.map((file) => ({ ...file, path: file.path.slice(outer.length) }))
    : files;
};

/** The ones that were built, or the ones at the top. Everything else in there is how they were made. */
const findPlugins = (packed: PackedFile[]): PackedFile[] => {
  const files = withoutOuterFolder(packed);
  const isAt = (folder: string, path: string) => path.startsWith(folder) && !path.slice(folder.length).includes('/');
  const built = files.filter(({ path }) => isAt(BUILD_FOLDER, path));

  return (built.length > 0 ? built : files.filter(({ path }) => isAt('', path))).filter(({ path }) => isScript(path));
};

const readPacked = async (packed: PackedFile[]): Promise<PluginFile[]> => {
  const plugins = findPlugins(packed);

  if (plugins.length === 0) {
    throw new PluginError(t.CLIENT_PLUGINS_NONE_INSIDE);
  }

  return Promise.all(plugins.map(async ({ path, read }) => ({ name: getFileName(path), code: await read() })));
};

const readZip = async (zip: File) => {
  const { strFromU8, unzipSync } = await import('fflate');
  const bytes = new Uint8Array(await zip.arrayBuffer());

  try {
    const entries = unzipSync(bytes, { filter: ({ name }) => isScript(name) && !name.startsWith(MAC_FOLDER) });

    return Object.entries(entries).map(([path, content]): PackedFile => ({
      path,
      read: async () => strFromU8(content),
    }));
  } catch {
    throw new PluginError(t.CLIENT_PLUGINS_BROKEN_ZIP);
  }
};

/** One call doesn't always give everything that's in a folder. */
const listFolder = async (folder: FileSystemDirectoryEntry) => {
  const reader = folder.createReader();
  const entries: FileSystemEntry[] = [];
  let found: FileSystemEntry[];

  do {
    found = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
    entries.push(...found);
  } while (found.length > 0);

  return entries;
};

const toPackedFile = (entry: FileSystemEntry, folder: string): PackedFile => ({
  path: folder + entry.name,

  read: async () => {
    const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));

    return file.text();
  },
});

/** Only looks where plugins can be, because the rest can have thousands of files. */
const readFolder = async (folder: FileSystemDirectoryEntry): Promise<PackedFile[]> => {
  const entries = await listFolder(folder);
  const buildFolder = entries.find((entry) => entry.isDirectory && `${entry.name}/` === BUILD_FOLDER);
  const built = buildFolder ? await listFolder(buildFolder as FileSystemDirectoryEntry) : [];

  return [
    ...entries.filter((entry) => entry.isFile).map((entry) => toPackedFile(entry, '')),
    ...built.filter((entry) => entry.isFile).map((entry) => toPackedFile(entry, BUILD_FOLDER)),
  ];
};

const readSource = async (source: PluginSource): Promise<PluginFile[]> => {
  if (!(source instanceof File)) {
    return readPacked(await readFolder(source));
  }

  if (isZip(source)) {
    return readPacked(await readZip(source));
  }

  if (!isScript(source.name)) {
    throw new PluginError(t.CLIENT_PLUGIN_WRONG_TYPE);
  }

  return [{ name: source.name, code: await source.text() }];
};

/** Like when a folder is dropped together with a zip of it. */
const withoutCopies = (files: PluginFile[]) => [...new Map(files.map((file) => [file.code, file])).values()];

/** Gets the code of plugins from files, folders and zips, without running it. */
export const readPluginFiles = async (sources: PluginSource[]): Promise<PluginFiles> => {
  const results = await Promise.allSettled(sources.map(readSource));

  return {
    files: withoutCopies(results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []))),

    refused: results.flatMap((result, index) =>
      result.status === 'rejected'
        ? [{ name: sources[index]!.name, outcome: 'refused' as const, reason: result.reason as unknown }]
        : [],
    ),
  };
};
