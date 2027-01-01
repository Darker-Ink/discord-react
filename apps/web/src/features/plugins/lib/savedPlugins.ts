import { plugins as settings, type SavedPlugin } from '@discord/settings';

export const getSavedPlugins = () => settings.get('saved');

export const savePlugin = (file: string, plugin: SavedPlugin) => {
  settings.set('saved', { ...getSavedPlugins(), [file]: plugin });
};

export const forgetPlugin = (file: string) => {
  const { [file]: _forgotten, ...saved } = getSavedPlugins();

  settings.set('saved', saved);
};
