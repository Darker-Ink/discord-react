/**
 * Keeps the files of every version for 30 days, so that pages which are open stay whole when a new version is published.
 * Run it before that: `node site/keepOldFiles.ts <folder with dist and wrangler.jsonc>`.
 *
 * It has to run every few days, or files in use get too old. Without access to R2 it takes the bucket out of the settings, and the site goes online without old files.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { gzipSync } from 'node:zlib';
import ts from 'typescript';
import { BUCKET, getKey, isCompressed } from './bucket.ts';

const DAY = 24 * 60 * 60 * 1000;

/** R2 deletes files this long after their upload. */
const LIFETIME_DAYS = 33;

/** Files that are still in use are uploaded again after this, so none is deleted within 30 days of its last use. */
const REFRESH_DAYS = 3;

/** Cloudflare takes 1200 requests in 5 minutes. What's left goes with the next version. */
const MAX_UPLOADS = 300;
const PARALLEL_UPLOADS = 6;

/** R2 is free up to 10 GB. Above this nothing is added until older files are gone. */
const MAX_BYTES = 8e9;

const RETRY_DELAYS = [1000, 4000];

const RECORD = 'record.json';

/** Languages change with every new text, and a page that's open has its own already. Maps are only for the newest version. */
const SKIPPED = /^languages\/|\.map$/;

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

class CloudflareError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const { CLOUDFLARE_ACCOUNT_ID: accountId, CLOUDFLARE_API_TOKEN: token } = process.env;
const address = process.env.CLOUDFLARE_API_BASE_URL ?? 'https://api.cloudflare.com/client/v4';
const root = process.argv[2] ?? '.';
const configFile = path.join(root, 'wrangler.jsonc');
const assets = path.join(root, 'dist/assets');

const warn = (message: string) => console.log(`::warning::${message}`);

const isTemporary = (error: unknown) => {
  return !(error instanceof CloudflareError) || error.status === 429 || error.status >= 500;
};

const send = async (method: string, route: string, body?: BodyInit, type = 'application/json') => {
  const response = await fetch(`${address}/accounts/${accountId}/r2/buckets${route}`, {
    method,
    body,
    headers: { Authorization: `Bearer ${token}`, ...(body !== undefined && { 'Content-Type': type }) },
  });

  if (!response.ok) {
    throw new CloudflareError(response.status, `${response.status} ${(await response.text()).slice(0, 300)}`);
  }

  return response;
};

const request = async (...options: Parameters<typeof send>) => {
  for (const delay of RETRY_DELAYS) {
    try {
      return await send(...options);
    } catch (error) {
      if (!isTemporary(error)) {
        throw error;
      }

      await setTimeout(delay);
    }
  }

  return send(...options);
};

/** Null when it isn't there. */
const ignoreMissing = (error: unknown) => {
  if (error instanceof CloudflareError && error.status === 404) {
    return null;
  }

  throw error;
};

/** Makes the bucket the first time. Setting the rule again changes nothing. */
const prepareBucket = async () => {
  const found = await request('GET', `/${BUCKET}`).catch(ignoreMissing);

  if (!found) {
    await request('POST', '', JSON.stringify({ name: BUCKET }));
  }

  const rule = {
    id: 'Delete files of old versions',
    enabled: true,
    conditions: { prefix: 'assets/' },
    deleteObjectsTransition: { condition: { type: 'Age', maxAge: (LIFETIME_DAYS * DAY) / 1000 } },
  };

  await request('PUT', `/${BUCKET}/lifecycle`, JSON.stringify({ rules: [rule] }));
};

const removeBucketFromConfig = async () => {
  const { config } = ts.parseConfigFileTextToJson(configFile, await readFile(configFile, 'utf8')) as {
    config: Record<string, unknown>;
  };

  delete config.r2_buckets;
  await writeFile(configFile, JSON.stringify(config, null, 2));
};

const loadRecord = async (): Promise<FileRecord> => {
  const response = await request('GET', `/${BUCKET}/objects/${RECORD}`).catch(ignoreMissing);

  return response ? ((await response.json()) as FileRecord) : { files: {}, added: {} };
};

const upload = async (file: string): Promise<StoredFile> => {
  const content = await readFile(path.join(assets, file));
  const body = isCompressed(file) ? gzipSync(content, { level: 9 }) : content;
  const key = getKey(`assets/${file}`).split('/').map(encodeURIComponent).join('/');

  await request('PUT', `/${BUCKET}/objects/${key}`, new Uint8Array(body), 'application/octet-stream');

  return { uploadedAt: Date.now(), bytes: body.length };
};

/** Code changes the most, so it goes first. */
const byImportance = (a: string, b: string) => Number(isCompressed(b)) - Number(isCompressed(a));

const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);

const keepFiles = async () => {
  const record = await loadRecord();
  const names = await readdir(assets, { recursive: true, withFileTypes: true });

  const current = names
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(assets, path.join(entry.parentPath, entry.name)).replaceAll(path.sep, '/'))
    .filter((file) => !SKIPPED.test(file));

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

  const count = queue.length;

  const work = async () => {
    for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
      const stored = await upload(file);

      if (!files[file]) {
        added[today] = (added[today] ?? 0) + stored.bytes;
      }

      files[file] = stored;
    }
  };

  const results = await Promise.allSettled(Array.from({ length: PARALLEL_UPLOADS }, work));

  await request('PUT', `/${BUCKET}/objects/${RECORD}`, JSON.stringify({ files, added } satisfies FileRecord));

  const missing = current.filter((file) => !files[file]).length;
  const total = (sum(Object.values(added)) / 1e9).toFixed(2);

  console.log(`Uploaded ${count} files, ${missing} are left for later. At most ${total} GB are stored.`);

  if (isFull) {
    warn('The space for old files is used up. Pages that are open can need a reload until older files are gone.');
  }

  const failed = results.find((result) => result.status === 'rejected');

  if (failed) {
    throw failed.reason;
  }
};

const isReady = await prepareBucket().then(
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
