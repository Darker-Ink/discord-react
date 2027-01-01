/**
 * Packages the app the way it's released: without its web part, which it downloads, and with updates. It fills
 * `release/<system>` with what `apps/worker/scripts/release.ts` needs.
 *
 *   node scripts/release.mjs [--version 0.1.40] [--address https://…/updates] [--key <public key>] [--no-installer]
 *
 * Without a version, it's made from how often the app around the web part was changed, so that it stays the same when
 * only the web part is new.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build, Platform } from 'electron-builder';
import { packHost } from './packHost.mjs';

const ADDRESS = 'https://client.discord-mana.dev/updates';

/** What the app around the web part is made of. */
const SOURCES = ['apps/desktop', 'packages/updates', 'packages/core/src/contentSecurityPolicy.ts'];

const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'release');
const system = `${process.platform}-${process.arch}`;

const { values } = parseArgs({
  options: {
    version: { type: 'string' },
    address: { type: 'string', default: ADDRESS },
    key: { type: 'string' },
    'no-installer': { type: 'boolean', default: false },
  },
});

const countChanges = () => {
  const repository = join(root, '../..');

  return execFileSync('git', ['rev-list', '--count', 'HEAD', '--', ...SOURCES], { cwd: repository })
    .toString()
    .trim();
};

const version = values.version ?? `0.1.${countChanges()}`;

mkdirSync(join(output, system), { recursive: true });

writeFileSync(
  join(output, 'build.json'),
  JSON.stringify({ version, channel: 'canary', address: values.address, publicKey: values.key }),
);

process.env.INKCORD_VERSION = version;

const files = await build({
  projectDir: root,
  config: 'electron-builder.config.ts',
  targets: Platform.current().createTarget(values['no-installer'] ? 'dir' : undefined),
});

await packHost({ output, folder: join(output, system), version });

// It names them after the version, and the download should have the same name each time.
for (const file of files.filter((name) => /\.(?:exe|dmg|deb)$/.test(name))) {
  renameSync(file, join(output, system, `Inkcord-${system}${file.slice(file.lastIndexOf('.'))}`));
}

console.log(readdirSync(join(output, system)));
