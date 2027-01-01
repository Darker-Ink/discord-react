/**
 * Puts a release of the desktop app online, or into a folder to try it out:
 *
 *   node scripts/release.ts <folder> --number 42 --commit <hash> [--channel canary] [--local <folder>]
 *
 * The folder has the web app in `web`, and for each system a folder like `win32-x64` with `host.json` (`{ "version" }`),
 * `host.tar` and the installer. A system that's left out, or has the version of the last release, keeps its host.
 *
 * Takes the key from UPDATE_SIGNING_KEY. `--local` makes its own, and writes the public one next to the files.
 */
import type { Installer, Manifest, PackedFile, SignedManifest, System, WebFile } from '@discord/updates';
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import { listFiles } from './listFiles.ts';
import { runParallel } from './runParallel.ts';
import { createFolderStore, r2Store } from './stores.ts';

const compress = promisify(brotliCompress);

/** So that downloads that have started can finish. */
const KEPT_RELEASES = 3;

const PARALLEL_FILES = 6;
const SYSTEM = /^(?:win32|darwin|linux)-(?:x64|arm64)$/;
const NOT_INSTALLERS = new Set(['host.json', 'host.tar']);

interface Release {
  manifests: Manifest[];

  /** Everything that's stored for it. Most of it is shared with other releases. */
  keys: string[];
}

interface History {
  /** The newest first. */
  releases: Release[];

  /** What's online by the hash of the file itself, so that it isn't compressed again. */
  files: Record<string, PackedFile>;
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    number: { type: 'string' },
    commit: { type: 'string' },
    channel: { type: 'string', default: 'canary' },
    local: { type: 'string' },
  },
});

const [folder = ''] = positionals;
const { channel, commit = '', local } = values;
const release = Number(values.number);

if (!folder || !commit || !(release > 0) || !/^[a-z]+$/.test(channel)) {
  throw new Error('It needs a folder, --number and --commit');
}

const store = local ? createFolderStore(local) : r2Store;
const historyKey = `updates/${channel}/history.json`;

const loadKey = async () => {
  if (!local) {
    return createPrivateKey({
      key: Buffer.from(process.env.UPDATE_SIGNING_KEY ?? '', 'base64'),
      type: 'pkcs8',
      format: 'der',
    });
  }

  const file = path.join(local, 'test-key.txt');
  const saved = await readFile(file, 'utf8').catch(() => null);

  const key = saved
    ? createPrivateKey({ key: Buffer.from(saved, 'base64'), type: 'pkcs8', format: 'der' })
    : generateKeyPairSync('ed25519').privateKey;

  await store.put('test-key.txt', key.export({ type: 'pkcs8', format: 'der' }).toString('base64'));

  await store.put(
    'test-public-key.txt',
    createPublicKey(key).export({ type: 'spki', format: 'der' }).toString('base64'),
  );

  return key;
};

const describe = (content: Uint8Array) => ({
  sha256: createHash('sha256').update(content).digest('hex'),
  size: content.length,
});

const getFileKey = ({ download }: PackedFile) => `updates/files/${download.sha256}`;
const getInstallerKey = ({ sha256, name }: Installer) => `updates/installers/${sha256}/${name}`;

const key = await loadKey();
const history: History = JSON.parse((await store.get(historyKey)) ?? '{"releases":[],"files":{}}');
const [latest] = history.releases;

if (latest?.manifests.some((manifest) => manifest.release >= release)) {
  throw new Error(`Release ${release} isn't newer than the last one`);
}

/** Uploads a file when it isn't online yet. */
const pack = async (content: Uint8Array): Promise<PackedFile> => {
  const info = describe(content);
  const known = history.files[info.sha256];

  if (known) {
    return known;
  }

  const compressed = await compress(content, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 9, [constants.BROTLI_PARAM_SIZE_HINT]: content.length },
  });

  const packed = { ...info, download: describe(compressed) };

  await store.put(getFileKey(packed), compressed);
  history.files[info.sha256] = packed;

  return packed;
};

const packWeb = async () => {
  const root = path.join(folder, 'web');
  const names = (await listFiles(root)).filter((name) => !name.endsWith('.map'));
  const files: WebFile[] = [];

  await runParallel(names, PARALLEL_FILES, async (name) => {
    files.push({ path: name, ...(await pack(await readFile(path.join(root, name)))) });
  });

  files.sort((a, b) => (a.path < b.path ? -1 : 1));

  return { files, list: await pack(Buffer.from(JSON.stringify(files))) };
};

const packInstaller = async (system: System): Promise<Installer | null> => {
  const names = await readdir(path.join(folder, system));
  const [name, ...others] = names.filter((entry) => !NOT_INSTALLERS.has(entry));

  if (!name || others.length > 0) {
    throw new Error(`${system} needs exactly one installer, and has ${others.length > 0 ? names.join(', ') : 'none'}`);
  }

  const content = await readFile(path.join(folder, system, name));
  const installer = { name: name.replaceAll(/[^\w.-]/g, '-'), ...describe(content) };

  await store.put(getInstallerKey(installer), content);

  return installer;
};

const packHost = async (system: System): Promise<Pick<Manifest, 'host' | 'installer'>> => {
  const root = path.join(folder, system);
  const info = await readFile(path.join(root, 'host.json'), 'utf8').catch(() => null);
  const last = latest?.manifests.find((manifest) => manifest.system === system);
  const { version } = JSON.parse(info ?? '{}') as { version?: string };

  if (last && (!version || version === last.host.version)) {
    return last;
  }

  if (!version) {
    throw new Error(`${system} has no host.json`);
  }

  const host = { version, ...(await pack(await readFile(path.join(root, 'host.tar')))) };

  return { host, installer: await packInstaller(system) };
};

const signManifest = (manifest: Manifest): SignedManifest => {
  const text = JSON.stringify(manifest);

  return { manifest: text, signature: sign(null, Buffer.from(text), key).toString('base64') };
};

const packSystem = async (system: System, web: PackedFile, releasedAt: string): Promise<Manifest> => {
  const { host, installer } = await packHost(system);

  return {
    format: 1,
    channel,
    system,
    release,
    version: `0.1.${release}`,
    commit,
    releasedAt,
    host,
    web,
    installer,
  };
};

const packRelease = async () => {
  const added = (await readdir(folder)).filter((name): name is System => SYSTEM.test(name));
  const systems = new Set([...added, ...(latest?.manifests ?? []).map(({ system }) => system)]);
  const releasedAt = new Date().toISOString();
  const web = await packWeb();
  const manifests: Manifest[] = [];

  for (const system of systems) {
    manifests.push(await packSystem(system, web.list, releasedAt));
  }

  return { web, manifests };
};

const { web, manifests } = await packRelease().catch(async (error: unknown) => {
  // What's online already doesn't have to be uploaded the next time.
  await store.put(historyKey, JSON.stringify(history));

  throw error;
});

const newest: Release = {
  manifests,
  keys: [...new Set([...web.files, web.list, ...manifests.map(({ host }) => host)].map(getFileKey))],
};

const kept = [newest, ...history.releases.slice(0, KEPT_RELEASES - 1)];
const keptKeys = new Set(kept.flatMap(({ keys }) => keys));
const keptInstallers = new Set(manifests.flatMap(({ installer }) => (installer ? [getInstallerKey(installer)] : [])));

const oldFiles = Object.values(history.files).filter((file) => !keptKeys.has(getFileKey(file)));

const oldInstallers = history.releases
  .flatMap((entry) => entry.manifests)
  .flatMap(({ installer }) => (installer ? [getInstallerKey(installer)] : []))
  .filter((installerKey) => !keptInstallers.has(installerKey));

const files = Object.fromEntries(Object.entries(history.files).filter(([, file]) => keptKeys.has(getFileKey(file))));

// From here on the apps see it, so everything it needs has to be there.
for (const manifest of manifests) {
  await store.put(`updates/${channel}/${manifest.system}.json`, JSON.stringify(signManifest(manifest)));
}

await store.put(historyKey, JSON.stringify({ releases: kept, files } satisfies History));
await runParallel([...new Set([...oldFiles.map(getFileKey), ...oldInstallers])], PARALLEL_FILES, store.delete);

console.log(`Release ${release} is online for ${manifests.map(({ system }) => system).join(', ')}.`);
