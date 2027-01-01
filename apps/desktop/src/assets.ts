import { app } from 'electron';
import { join } from 'node:path';

/** Where a picture of the app is. The installed app has them too, next to its code. */
export const getAssetPath = (name: string) => join(app.getAppPath(), 'assets', name);
