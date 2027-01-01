/**
 * Puts the installer that the website gives for this system where `tryInstaller.mjs` looks for it:
 * `node scripts/downloadRelease.mjs`.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ADDRESS = 'https://inkcord.discord-mana.dev/download';

const system = `${process.platform}-${process.arch}`;
const folder = join(fileURLToPath(new URL('..', import.meta.url)), 'release', system);
const response = await fetch(`${ADDRESS}/${system}`);

if (!response.ok) {
  throw new Error(`There's no installer for ${system}: ${response.status}`);
}

const content = Buffer.from(await response.arrayBuffer());
const sha256 = createHash('sha256').update(content).digest('hex');

// It leads to `…/installers/<hash>/<name>`.
const [name, expected] = new URL(response.url).pathname.split('/').reverse();

if (sha256 !== expected) {
  throw new Error(`The installer is damaged: ${sha256} instead of ${expected}`);
}

mkdirSync(folder, { recursive: true });
writeFileSync(join(folder, name), content);

console.log(name, content.length, sha256);
