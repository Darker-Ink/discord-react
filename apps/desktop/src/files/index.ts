import { app, dialog } from 'electron';
import { writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { handle } from '@desktop/ipc';
import { getMainWindow } from '@desktop/window';
import { FILE_CHANNELS } from './channels';

interface FileToSave {
  name: string;
  content: ArrayBuffer;
}

const isFileToSave = (value: unknown): value is FileToSave => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'content' in value &&
    value.content instanceof ArrayBuffer
  );
};

/** Saves files where the user wants them. Call this once the app is ready. */
export const serveFiles = () => {
  let folder = app.getPath('downloads');

  handle(FILE_CHANNELS.save, async (file) => {
    const window = getMainWindow();

    if (!window || !isFileToSave(file)) {
      return false;
    }

    const { canceled, filePath } = await dialog.showSaveDialog(window, {
      defaultPath: join(folder, basename(file.name)),
    });

    if (canceled) {
      return false;
    }

    // The next one starts in the same folder.
    folder = dirname(filePath);
    await writeFile(filePath, Buffer.from(file.content));

    return true;
  });
};
