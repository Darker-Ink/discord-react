import type { FileHandle } from 'node:fs/promises';
import { createReadStream, createWriteStream, promises } from 'node:original-fs';
import { dirname, isAbsolute, join, normalize, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';

// Electron's own functions for files take an `app.asar` for a folder.
const { mkdir, open, symlink } = promises;

const BLOCK = 512;

/** Where the fields of a file's header are, and how long they are. */
const NAME = [0, 100] as const;
const MODE = [100, 8] as const;
const SIZE = [124, 12] as const;
const TYPE = [156, 1] as const;
const LINK = [157, 100] as const;
const PREFIX = [345, 155] as const;

/** What has a name that's too long for its own field. */
const FORMAT = [257, 5] as const;
const WITH_PREFIX = 'ustar';

const FILE = '0';
const SYMBOLIC_LINK = '2';

const readText = (header: Buffer, [start, length]: readonly [number, number]) => {
  return header
    .toString('utf8', start, start + length)
    .split('\0')[0]
    .trim();
};

interface Entry {
  type: string;
  name: string;
  link: string;
  mode: number;

  /** In bytes. */
  size: number;
}

const readEntry = async (archive: FileHandle, position: number): Promise<Entry | null> => {
  const header = Buffer.alloc(BLOCK);
  const { bytesRead } = await archive.read(header, 0, BLOCK, position);

  if (bytesRead < BLOCK) {
    return null;
  }

  const prefix = readText(header, FORMAT) === WITH_PREFIX ? readText(header, PREFIX) : '';
  const name = readText(header, NAME);

  return {
    type: readText(header, TYPE) || FILE,
    name: prefix ? `${prefix}/${name}` : name,
    link: readText(header, LINK),
    mode: parseInt(readText(header, MODE) || '644', 8) & 0o777,
    size: parseInt(readText(header, SIZE) || '0', 8),
  };
};

/** Null for what shouldn't be written. */
type GetPath = (name: string) => string | null;

const keepAll: GetPath = (name) => name;

/** Writes the files of a tar archive into a folder. Nothing gets out of it, and its links stay in it. */
export const untar = async (path: string, folder: string, getPath: GetPath = keepAll) => {
  const check = (target: string, name: string) => {
    if (!target.startsWith(folder + sep)) {
      throw new Error(`Outside of the folder: ${name}`);
    }
  };

  const write = async ({ type, name, link, mode, size }: Entry, start: number) => {
    const wanted = type === FILE || type === SYMBOLIC_LINK ? getPath(name) : null;

    if (!name || wanted === null) {
      return;
    }

    const target = join(folder, normalize(wanted));

    check(target, name);
    await mkdir(dirname(target), { recursive: true });

    if (type === SYMBOLIC_LINK) {
      check(isAbsolute(link) ? link : resolve(dirname(target), link), name);
      await symlink(link, target);

      return;
    }

    const content = size > 0 ? createReadStream(path, { start, end: start + size - 1 }) : [];

    await pipeline(content, createWriteStream(target, { mode }));
  };

  const archive = await open(path);

  try {
    let position = 0;

    for (let entry = await readEntry(archive, position); entry; entry = await readEntry(archive, position)) {
      await write(entry, position + BLOCK);
      position += BLOCK + Math.ceil(entry.size / BLOCK) * BLOCK;
    }
  } finally {
    await archive.close();
  }
};
