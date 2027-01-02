/**
 * Loads Discord's module for Krisp in Electron, exactly as Discord delivers it, and says what it answers. Only for
 * GitHub's computers: `node ../../.github/scripts/tryKrisp.mjs` in `apps/desktop`.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';

const MODULES = {
  win32: ['win/x64/1.0.1445', '04bf036704ccceac10c7e567a2e32174f842ed3b74e5003b48b5273ea7d93956'],
  darwin: ['osx/universal/0.0.1681', 'bbbed8cc23a4a202e088fa7fc6caf36620abb7513fcfc3e6cb7a4d5dcfde8248'],
  linux: ['linux/x64/1.0.2600', '0ba421ed525ca45e2cb822efdfe9d5cba157615220c35583f58b2ca723b67e5a'],
};

const MAIN = `
  const { app, BrowserWindow } = require('electron');

  app.whenReady().then(async () => {
    const webPreferences = { preload: __dirname + '/preload.js', sandbox: false };
    const window = new BrowserWindow({ show: false, webPreferences });

    window.webContents.on('console-message', ({ message }) => console.log('krisp:', message));
    await window.loadURL('data:text/html,');
    setTimeout(() => app.exit(), 3000);
  });
`;

const PRELOAD = `
  try {
    const krisp = require('./files');

    console.log('loaded', krisp.getSdkVersion(), krisp.getSuppressionLevel());
    krisp.getNcModels().then((models) => console.log('models', JSON.stringify(models)));
  } catch (error) {
    console.log('refused:', error.message);
  }
`;

const [path, sha256] = MODULES[process.platform];
const response = await fetch(`https://canary.dl2.discordapp.net/distro/app/canary/${path}/discord_krisp/1/full.distro`);
const content = Buffer.from(await response.arrayBuffer());

if (createHash('sha256').update(content).digest('hex') !== sha256) {
  throw new Error("It isn't the file that was expected");
}

const folder = mkdtempSync(join(tmpdir(), 'krisp-'));

writeFileSync(join(folder, 'module.tar'), brotliDecompressSync(content));
execFileSync('tar', ['-xf', 'module.tar'], { cwd: folder });
writeFileSync(join(folder, 'main.js'), MAIN);
writeFileSync(join(folder, 'preload.js'), PRELOAD);

const electron = createRequire(join(process.cwd(), 'package.json'))('electron');
const args = process.platform === 'linux' ? ['--no-sandbox', 'main.js'] : ['main.js'];
const { stdout, status } = spawnSync(electron, args, { cwd: folder, encoding: 'utf8', timeout: 60_000 });

console.log(stdout, `ended with ${status}`);
