import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const SCRIPT = "import('vite').then(({ createBuilder }) => createBuilder()).then((builder) => builder.buildApp())";

// Each one in a process of its own, so that they run side by side.
const buildApp = async (name) => {
  const build = spawn(process.execPath, ['--input-type=module', '--eval', SCRIPT], {
    cwd: fileURLToPath(new URL(`../../${name}`, import.meta.url)),
    stdio: 'inherit',
  });

  const [code] = await once(build, 'exit');

  if (code !== 0) {
    process.exit(1);
  }
};

/** Builds `web`, `desktop` or both. */
export const buildApps = (...names) => Promise.all(names.map(buildApp));
