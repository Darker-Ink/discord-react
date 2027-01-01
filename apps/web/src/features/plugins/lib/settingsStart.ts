/** How the ids of a plugin's settings start, so that they never replace the ones of the app or another plugin. */
export const getSettingsStart = (pluginId: string) => `plugin/${pluginId}/`;
