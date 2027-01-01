/** One of Discord's native modules, as `scripts/pinModules.mjs` wrote it down. */
export interface PinnedModule {
  /** Of Discord's app, and then the module's own. */
  version: string;

  url: string;
  sha256: string;

  /** In bytes, as it's downloaded. */
  size: number;
}

export type ModuleName = 'discord_voice' | 'discord_utils';

export interface ModuleToInstall extends PinnedModule {
  name: ModuleName;
}
