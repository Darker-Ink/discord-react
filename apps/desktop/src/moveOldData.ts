import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { app } from 'electron';

/** Installed and from `pnpm desktop`. */
const OLD_NAMES = { inkcord: 'discord-react', '@discord/desktop': '@discord-react/desktop' };

/** Keeps the login and settings from before the app was called Inkcord. Has to come before anything opens the folder. */
export const moveOldData = () => {
  const oldName = OLD_NAMES[app.getName() as keyof typeof OLD_NAMES];

  if (!oldName) {
    return;
  }

  const oldPath = join(app.getPath('appData'), oldName);
  const path = join(app.getPath('appData'), app.getName());

  if (existsSync(oldPath) && !existsSync(path)) {
    mkdirSync(dirname(path), { recursive: true });
    renameSync(oldPath, path);
  }
};
