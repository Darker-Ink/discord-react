import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);

const COMMANDS: Record<string, [file: string, args: string[]]> = {
  win32: ['tasklist', ['/fo', 'csv', '/nh']],
  darwin: ['ps', ['-axo', 'comm=']],
  linux: ['ps', ['-axo', 'comm=']],
};

const MAX_OUTPUT = 4 * 1024 * 1024;

/** File names of what's running. Empty when the system doesn't say. */
export const getRunningPrograms = async (): Promise<string[]> => {
  const command = COMMANDS[process.platform];

  if (!command) {
    return [];
  }

  try {
    const { stdout } = await run(...command, { maxBuffer: MAX_OUTPUT, windowsHide: true });
    const lines = stdout.split(/\r?\n/);

    // On Windows each line starts with the name in quotes. On Macs it's the whole path.
    return lines.map((line) => (process.platform === 'win32' ? line.split('"')[1] : line.trim())).filter(Boolean);
  } catch {
    return [];
  }
};
