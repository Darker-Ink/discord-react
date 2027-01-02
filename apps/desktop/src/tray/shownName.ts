import { app } from 'electron';
import { getSavedSettings } from '@desktop/system/settingsFile';

/** What the user wants the app to be called. Its real name is also that of its data folder. */
export const getShownName = () => (getSavedSettings().hasDiscordBranding ? 'Discord' : app.getName());
