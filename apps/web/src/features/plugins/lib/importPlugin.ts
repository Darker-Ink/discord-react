import type { PluginFile } from '@discord/core';
import type { Plugin } from '@discord/plugin-api';
import { intl, t } from '@discord/i18n';

/** It's a file name and part of the names of saved settings. */
const ID_RE = /^[\w-][\w.-]*$/;

const isPlugin = (value: unknown): value is Plugin => {
  const { manifest, start } = (value ?? {}) as Partial<Plugin>;

  return (
    typeof start === 'function' &&
    typeof manifest?.id === 'string' &&
    ID_RE.test(manifest.id) &&
    typeof manifest.name === 'string' &&
    typeof manifest.version === 'string' &&
    Array.isArray(manifest.authors)
  );
};

/** Runs the file, but doesn't start the plugin yet. Throws when it's broken or something else. */
export const importPlugin = async ({ name, code }: PluginFile): Promise<Plugin> => {
  // The comment gives it a name in stack traces and the developer tools.
  const source = `${code}\n//# sourceURL=plugins/${encodeURIComponent(name)}`;
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));

  try {
    const module = (await import(/* @vite-ignore */ url)) as { default?: unknown };

    if (!isPlugin(module.default)) {
      throw new Error(intl.string(t.CLIENT_PLUGIN_WRONG_FILE));
    }

    return module.default;
  } finally {
    URL.revokeObjectURL(url);
  }
};
