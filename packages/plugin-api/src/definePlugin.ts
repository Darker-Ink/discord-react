import type { Plugin, PluginContext } from './plugin';

/** What the plugin got from the app. It's there before anything of the plugin runs. */
export let app: PluginContext;

/** Use this as the plugin's default export. */
export const definePlugin = ({ patches, ...plugin }: Plugin): Plugin => ({
  ...plugin,

  patches: (context) => {
    app = context;
    patches?.(context);
  },
});
