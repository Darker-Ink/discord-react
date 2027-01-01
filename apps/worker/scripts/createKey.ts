/**
 * Makes the key that updates of the desktop app are signed with: `pnpm --filter @discord/worker create:key`.
 *
 * The private half goes to GitHub as a secret, and nowhere else. The public half goes into the app, so commit that file.
 * Apps that are installed only accept the key they came with, so this is for the first time only.
 */
import { spawnSync } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const SECRET = 'UPDATE_SIGNING_KEY';
const REPOSITORY = 'Darker-Ink/inkcord';
const PUBLIC_KEY_FILE = new URL('../../../packages/updates/src/publicKey.ts', import.meta.url);

const source = await readFile(PUBLIC_KEY_FILE, 'utf8');

if (!source.includes('= null;') && !process.argv.includes('--replace')) {
  console.error('There is a key already. With another one, apps that are installed stop updating. --replace does it.');
  process.exit(1);
}

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const secret = privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');

const { status } = spawnSync('gh', ['secret', 'set', SECRET, '--repo', REPOSITORY], {
  input: secret,
  stdio: ['pipe', 'inherit', 'inherit'],
});

if (status !== 0) {
  console.log(`\nGitHub's command line didn't take it. Add it by hand, as a repository secret named ${SECRET}:`);
  console.log(`https://github.com/${REPOSITORY}/settings/secrets/actions/new\n\n${secret}\n`);
  console.log("Don't keep or share it anywhere else.");
}

const exported = publicKey.export({ type: 'spki', format: 'der' }).toString('base64');

await writeFile(PUBLIC_KEY_FILE, source.replace(/= .*;/, `= '${exported}';`));
console.log('The public key is in packages/updates/src/publicKey.ts. Commit it.');
