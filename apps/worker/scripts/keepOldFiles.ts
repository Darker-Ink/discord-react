/**
 * Keeps the files of every version for 30 days, so that pages which are open stay whole when a new version is published.
 * Run it before that: `node scripts/keepOldFiles.ts <folder of the web app> <wrangler.jsonc>`.
 *
 * It has to run every few days, or files in use get too old. Without access to R2 it takes the bucket out of the
 * settings, and the site goes online without old files and updates for the desktop app.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import ts from 'typescript';
// eslint-disable-next-line no-restricted-imports -- Node doesn't read the path aliases.
import { getKey, isCompressed } from '../src/oldFileKey.ts';
import { listFiles } from './listFiles.ts';
import { getObject, isTemporary, prepareBucket, putObject } from './r2.ts';
import { runParallel } from './runParallel.ts';

const DAY = 24 * 60 * 60 * 1000;

/** R2 deletes files this long after their upload. */
const LIFETIME_DAYS = 33;

/** Files that are still in use are uploaded again after this, so none is deleted within 30 days of its last use. */
const REFRESH_DAYS = 3;

/** So that it doesn't take long. What's left goes with the next version. */
const MAX_UPLOADS = 300;
const PARALLEL_UPLOADS = 6;

/** R2 is free up to 10 GB, and the desktop app needs some. Above this nothing is added until older files are gone. */
const MAX_BYTES = 6e9;

const RECORD = 'record.json';

/** Languages change with every new text, and a page that's open has its own already. Maps are only for the newest version. */
const isKept = (file: string) => /^assets\/(?!languages\/)/.test(file) && !file.endsWith('.map');

interface StoredFile {
  uploadedAt: number;
  bytes: number;
}

interface FileRecord {
  /** The files of the newest version. */
  files: Record<string, StoredFile>;

  /** How much was added on each day, as `2027-01-01`. */
  added: Record<string, number>;
}

const [web = '', configFile = ''] = process.argv.slice(2);

const warn = (message: string) => console.log(`::warning::${message}`);

const removeBucketFromConfig = async () => {
  const { config } = ts.parseConfigFileTextToJson(configFile, await readFile(configFile, 'utf8')) as {
    config: Record<string, unknown>;
  };

  delete config.r2_buckets;
  await writeFile(configFile, JSON.stringify(config, null, 2));
};

const loadRecord = async (): Promise<FileRecord> => {
  const response = await getObject(RECORD);

  return response ? ((await response.json()) as FileRecord) : { files: {}, added: {} };
};

const upload = async (file: string): Promise<StoredFile> => {
  const content = await readFile(path.join(web, file));
  const body = isCompressed(file) ? gzipSync(content, { level: 9 }) : content;

  await putObject(getKey(file), body);

  return { uploadedAt: Date.now(), bytes: body.length };
};

/** Code changes the most, so it goes first. */
const byImportance = (a: string, b: string) => Number(isCompressed(b)) - Number(isCompressed(a));

const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);

const keepFiles = async () => {
  const record = await loadRecord();
  const current = (await listFiles(web)).filter(isKept);

  const isFresh = (file: string) => Date.now() - (record.files[file]?.uploadedAt ?? 0) < REFRESH_DAYS * DAY;
  const today = new Date().toISOString().slice(0, 10);
  const oldest = new Date(Date.now() - (LIFETIME_DAYS + 1) * DAY).toISOString().slice(0, 10);

  const files = Object.fromEntries(Object.entries(record.files).filter(([file]) => current.includes(file)));
  const added = Object.fromEntries(Object.entries(record.added).filter(([day]) => day >= oldest));
  const isFull = sum(Object.values(added)) > MAX_BYTES;

  // What's in use already is refreshed either way, or it would be deleted.
  const queue = current
    .filter((file) => !isFresh(file) && (!isFull || file in files))
    .toSorted(byImportance)
    .slice(0, MAX_UPLOADS);

  const save = async (file: string) => {
    const stored = await upload(file);

    if (!files[file]) {
      added[today] = (added[today] ?? 0) + stored.bytes;
    }

    files[file] = stored;
  };

  try {
    await runParallel(queue, PARALLEL_UPLOADS, save);
  } finally {
    await putObject(RECORD, JSON.stringify({ files, added } satisfies FileRecord));
  }

  const missing = current.filter((file) => !files[file]).length;
  const total = (sum(Object.values(added)) / 1e9).toFixed(2);

  console.log(`Uploaded ${queue.length} files, ${missing} are left for later. At most ${total} GB are stored.`);

  if (isFull) {
    warn('The space for old files is used up. Pages that are open can need a reload until older files are gone.');
  }
};

const isReady = await prepareBucket('assets/', LIFETIME_DAYS).then(
  () => true,
  async (error: unknown) => {
    const reason = isTemporary(error) ? "R2 doesn't answer" : "R2 isn't switched on, or the token may not use it";

    warn(`Old files aren't available with this version, since ${reason}. ${String(error)}`);

    await removeBucketFromConfig();

    return false;
  },
);

if (isReady) {
  await keepFiles().catch((error: unknown) => warn(`Some files of this version aren't kept yet: ${String(error)}`));
}
