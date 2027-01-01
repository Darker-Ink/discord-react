/**
 * Installs what `pnpm package` or `downloadRelease.mjs` put in `release`, looks at what's there, and starts it the way a
 * user does. It takes pictures on the way. Only for GitHub's computers: `node scripts/tryInstaller.mjs`.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { takePicture } from './takePicture.mjs';

const SECOND = 1000;

/** The first start downloads the native modules, and the page too when it's a release. */
const LONGEST_WAIT = 90 * SECOND;

const root = fileURLToPath(new URL('..', import.meta.url));
const pictures = join(root, 'pictures');
const system = `${process.platform}-${process.arch}`;
const getInstaller = (extension) => join(root, 'release', system, `Inkcord-${system}.${extension}`);

const run = (command, ...args) => {
  console.log('>', command, ...args);
  execFileSync(command, args, { stdio: 'inherit' });
};

const read = (command, ...args) => execFileSync(command, args).toString().trim();

const show = (name, ...files) => {
  for (const file of files) {
    console.log(existsSync(file) ? 'there:' : 'MISSING:', file);

    if (!existsSync(file)) {
      process.exitCode = 1;
    }
  }

  takePicture(join(pictures, `${name}.jpg`));
};

const waitFor = async (what, check) => {
  for (const end = Date.now() + LONGEST_WAIT; Date.now() < end; await wait(SECOND / 4)) {
    if (check()) {
      return;
    }
  }

  throw new Error(`Waited too long for ${what}`);
};

const tryWindows = async () => {
  const folder = join(process.env.LOCALAPPDATA, 'Inkcord');
  const programs = join(process.env.APPDATA, 'Microsoft/Windows/Start Menu/Programs');
  const countWindows = () => Number(read('powershell', '(Get-Process Inkcord -ea 0 | ? MainWindowTitle).Count'));

  spawn(getInstaller('exe'), { stdio: 'ignore' });
  await waitFor('the window of the installer', () => read('powershell', '(Get-Process Update -ea 0).Count') !== '0');
  await wait(SECOND);
  show('installing');

  await waitFor('the app', () => countWindows() > 0);
  await wait(35 * SECOND);
  console.log(readdirSync(folder));

  show('installed', join(folder, 'Inkcord.exe'), join(homedir(), 'Desktop/Inkcord.lnk'));
  run('powershell', `Get-ChildItem -Recurse '${programs}' -Filter *.lnk | % FullName`);

  // What opens links.
  for (const protocol of ['inkcord', 'discord']) {
    run('reg', 'query', `HKCU\\Software\\Classes\\${protocol}\\shell\\open\\command`);
  }

  run('powershell', 'Stop-Process -Name Inkcord');
  await wait(2 * SECOND);
  spawn(join(folder, 'Inkcord.exe'), { stdio: 'ignore' });
  await waitFor('the app from its shortcut', () => countWindows() > 0);

  run('powershell', 'Stop-Process -Name Inkcord');
  await wait(2 * SECOND);
  run(join(folder, 'Update.exe'), '--uninstall', '-s');
  await wait(5 * SECOND);
  console.log('left over:', existsSync(folder) ? readdirSync(folder) : 'nothing');

  const protocols = read('powershell', "(Test-Path 'HKCU:\\Software\\Classes\\inkcord\\shell\\open\\command')");

  console.log('links left over:', protocols);
};

const tryMac = async () => {
  run('hdiutil', 'attach', getInstaller('dmg'));
  run('open', '/Volumes/Inkcord');
  await wait(4 * SECOND);
  show('disk-image', '/Volumes/Inkcord/Inkcord.app', '/Volumes/Inkcord/Applications');

  run('cp', '-R', '/Volumes/Inkcord/Inkcord.app', '/Applications/');
  run('hdiutil', 'detach', '/Volumes/Inkcord');
  run('codesign', '--verify', '--deep', '--verbose=2', '/Applications/Inkcord.app');
  run('open', '/Applications/Inkcord.app');
  await wait(40 * SECOND);
  show('installed');
  run('pkill', '-x', 'Inkcord');
};

const tryLinux = async () => {
  run('sudo', 'apt-get', 'install', '-y', getInstaller('deb'));
  show('installed', '/opt/Inkcord/inkcord', '/usr/bin/inkcord', '/etc/apparmor.d/inkcord');

  const app = spawn('inkcord', { stdio: 'inherit' });

  await wait(35 * SECOND);

  // What opens links.
  for (const protocol of ['inkcord', 'discord']) {
    console.log(protocol, read('xdg-mime', 'query', 'default', `x-scheme-handler/${protocol}`));
  }

  if (app.exitCode !== null) {
    throw new Error(`The app ended with ${app.exitCode}`);
  }

  app.kill();
};

mkdirSync(pictures, { recursive: true });
await { win32: tryWindows, darwin: tryMac, linux: tryLinux }[process.platform]();
process.exit();
