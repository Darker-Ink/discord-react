import { getText, type PlainMessage } from '@discord/i18n';

/** Something that we say about a plugin. The texts aren't loaded yet when it's made during the start. */
export class PluginError extends Error {
  constructor(readonly text: PlainMessage) {
    super('The plugin was stopped');
  }
}

export const describePluginError = (error: unknown) => {
  if (error instanceof PluginError) {
    return getText(error.text);
  }

  return error instanceof Error ? error.message : String(error);
};
