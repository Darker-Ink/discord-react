import { blamePlugin } from './blame';
import { guard, guardOriginal } from './guard';

export interface Patch {
  /** The file of the plugin. */
  plugin: string;

  create: (original: unknown) => unknown;
}

/** The oldest patch first. Each gets what the one before it made, and one that throws is left out. */
export const applyPatches = (original: unknown, patches: Patch[], name: string) =>
  patches.reduce((value, { plugin, create }) => {
    const call = {};

    try {
      return guard(create(guardOriginal(value, name, call)), { name, plugin, call, original: value });
    } catch (error) {
      blamePlugin(plugin, error);

      return value;
    }
  }, original);
