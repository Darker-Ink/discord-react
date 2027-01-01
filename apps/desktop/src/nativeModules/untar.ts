import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, sep } from 'node:path';

const BLOCK = 512;

/** Where the fields of a file's header are, and how long they are. */
const NAME = [0, 100] as const;
const MODE = [100, 8] as const;
const SIZE = [124, 12] as const;
const TYPE = 156;

const FILE = '0';

const readText = (header: Buffer, [start, length]: readonly [number, number]) => {
  return header
    .toString('utf8', start, start + length)
    .split('\0')[0]
    .trim();
};

/** Null for what shouldn't be written. */
type GetPath = (name: string) => string | null;

/** Writes the files of a tar archive into a folder. Links aren't followed, and nothing gets out of the folder. */
export const untar = async (archive: Buffer, folder: string, getPath: GetPath) => {
  for (let offset = 0; offset + BLOCK <= archive.length;) {
    const header = archive.subarray(offset, offset + BLOCK);
    const name = readText(header, NAME);
    const size = parseInt(readText(header, SIZE) || '0', 8);
    const content = archive.subarray(offset + BLOCK, offset + BLOCK + size);
    const path = header.toString('latin1', TYPE, TYPE + 1) === FILE ? getPath(name) : null;

    offset += BLOCK + Math.ceil(size / BLOCK) * BLOCK;

    if (path === null) {
      continue;
    }

    const file = join(folder, normalize(path));

    if (!file.startsWith(folder + sep)) {
      throw new Error(`Outside of the folder: ${name}`);
    }

    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content, { mode: parseInt(readText(header, MODE), 8) & 0o777 });
  }
};
