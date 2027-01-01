import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Where electron-builder puts the app before it makes an installer, and what of it is installed. */
const findApp = (output) => {
  const names = readdirSync(output);

  if (process.platform === 'darwin') {
    const folder = names.find((name) => /^mac/.test(name));

    return { folder: join(output, folder), content: ['Inkcord.app'] };
  }

  const folder = names.find((name) => /^(?:win|linux)(?:-\w+)?-unpacked$/.test(name));

  return { folder: join(output, folder), content: readdirSync(join(output, folder)) };
};

/** Makes what an app that's installed downloads when the part around the page is new. */
export const packHost = ({ output, folder, version }) => {
  const app = findApp(output);

  execFileSync('tar', ['--format', 'ustar', '-cf', join(folder, 'host.tar'), '-C', app.folder, ...app.content]);
  writeFileSync(join(folder, 'host.json'), JSON.stringify({ version }));
};
