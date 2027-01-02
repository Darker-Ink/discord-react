import type { AppParts } from '@/features/plugins/lib/appParts';
import type { PluginContext } from '@discord/plugin-api';

/** What the helpers are built on. They only use the app's code late, as they're there before it. */
export interface HelperTools extends Pick<PluginContext, 'patch' | 'patchMethod' | 'get'> {
  getPart: <Name extends keyof AppParts>(name: Name) => AppParts[Name];

  /** Runs as soon as the app's own code is there. */
  onAppReady: (action: () => void) => void;

  /** Says that the plugin failed, and stops it. */
  onFailure: (error: unknown) => void;
}
