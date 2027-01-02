import type { SystemSettings } from '@discord/core';
import { app } from 'electron';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** The system keeps whether the app opens by itself. */
export interface SavedSettings extends Omit<SystemSettings, 'opensOnStartup'> {
  /** They've been told that the app stays in the tray. */
  knowsTray: boolean;

  /** The page tells it too late for the first windows. */
  hasDiscordBranding: boolean;
}

const DEFAULTS: SavedSettings = {
  startsMinimized: false,
  minimizesToTray: true,
  usesHardwareAcceleration: true,
  knowsTray: false,
  hasDiscordBranding: false,
};

const getPath = () => join(app.getPath('userData'), 'system.json');

const read = (): SavedSettings => {
  try {
    return { ...DEFAULTS, ...(JSON.parse(readFileSync(getPath(), 'utf8')) as Partial<SavedSettings>) };
  } catch {
    return DEFAULTS;
  }
};

let settings: SavedSettings | undefined;

/** They have to be there before the app is ready, so it doesn't wait for the disk. */
export const getSavedSettings = () => (settings ??= read());

export const saveSettings = (changes: Partial<SavedSettings>) => {
  settings = { ...getSavedSettings(), ...changes };
  writeFileSync(getPath(), JSON.stringify(settings));
};
