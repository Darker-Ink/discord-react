import { execFileSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { createWindowsInstaller } from 'electron-winstaller';

const ICON = 'https://raw.githubusercontent.com/Darker-Ink/inkcord/master/apps/desktop/assets/icons/inkcord.ico';

/** Its own install script does this, but pnpm doesn't run those. */
const select7Zip = () => {
  const folder = join(dirname(createRequire(import.meta.url).resolve('electron-winstaller')), '..');

  execFileSync(process.execPath, ['script/select-7z-arch.js'], { cwd: folder });
};

/**
 * An installer like Discord's: one click, a small window while it works, and nothing to choose. It installs for the user
 * only, with each version in a folder of its own.
 */
export const makeWindowsInstaller = async ({ root, folder, output, name, version }) => {
  select7Zip();

  // It wants one with this name.
  copyFileSync(join(root, '../../LICENSE'), join(folder, 'LICENSE'));

  await createWindowsInstaller({
    appDirectory: folder,
    outputDirectory: output,
    name: 'Inkcord',
    title: 'Inkcord',
    authors: 'Inkcord',
    description: 'A client for Discord',
    exe: 'Inkcord.exe',
    version,
    loadingGif: join(root, 'assets/installer/installing.gif'),
    setupIcon: join(root, 'assets/icons/inkcord.ico'),

    // For the list of installed programs, which only takes an address.
    iconUrl: ICON,
    setupExe: name,
    noMsi: true,
    noDelta: true,
  });
};
