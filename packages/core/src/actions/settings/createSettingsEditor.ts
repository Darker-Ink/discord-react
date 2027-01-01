import { SaveDelay } from '@core/constants';
import type { Section, SectionName, SettingsKind } from '@core/userSettings';
import type { ActionContext } from '@core/actions/context';
import { createSettingsSaver } from './createSettingsSaver';

export interface EditOptions {
  /** One of `SaveDelay`, or another time in milliseconds. */
  delay?: number;

  /** The id of an edit that isn't saved yet and that this one has in it. */
  replaces?: number;
}

export const createSettingsEditor = (context: ActionContext) => {
  const savers = {
    settings: createSettingsSaver('settings', context),
    frecency: createSettingsSaver('frecency', context),
  };

  let lastId = 0;

  /**
   * Changes a section of the synced settings, and saves it after the delay. `change` gets a copy to change. It can run
   * more than once, on newer settings too, so it has to set values and not turn them around. Returns the edit's id.
   */
  const edit = <Kind extends SettingsKind, Name extends SectionName<Kind>>(
    kind: Kind,
    section: Name,
    change: (section: Section<Kind, Name>) => void | false,
    { delay = SaveDelay.Rare, replaces }: EditOptions = {},
  ) => {
    lastId += 1;
    context.dispatcher.dispatch('USER_SETTINGS_EDIT', { id: lastId, kind, section, change, replaces });
    savers[kind].schedule(delay);

    return lastId;
  };

  return {
    edit,

    /** Saves everything now. Call it before the app closes or the account changes. */
    flush: async () => {
      await Promise.all([savers.settings.flush(), savers.frecency.flush()]);
    },

    /** Loads the favorites and what's used often. Call it where they're shown. It does nothing when they're there. */
    loadFrecency: savers.frecency.load,
  };
};

export type SettingsEditor = ReturnType<typeof createSettingsEditor>;
