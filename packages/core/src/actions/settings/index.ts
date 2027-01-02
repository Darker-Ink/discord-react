import { SaveDelay } from '@core/constants';
import {
  getUserSetting,
  setAccountTheme,
  settingDefinitions,
  type AccountTheme,
  type SettingDefinition,
  type UserSettingName,
  type UserSettingValue,
} from '@core/userSettings';
import type { ActionContext } from '@core/actions/context';
import { createSettingsEditor } from './createSettingsEditor';
import { createUseRecorder } from './createUseRecorder';
import { createEntranceSoundActions } from './entranceSounds';
import { createFavoriteChannelActions } from './favoriteChannels';
import { createFavoriteActions } from './favorites';
import { createFavoriteThreadActions } from './favoriteThreads';
import { createRaidAlertActions } from './raidAlerts';
import { createStatusActions } from './status';
import { createSuggestedChannelActions } from './suggestedChannels';

export type { NewCustomStatus, SettableStatus } from './status';

export const createSettingsActions = (context: ActionContext) => {
  const { dispatcher, stores } = context;
  const { userSettings } = stores;
  const editor = createSettingsEditor(context);
  const favoriteChannels = createFavoriteChannelActions(context, editor);

  const get = <Name extends UserSettingName>(name: Name): UserSettingValue<Name> => {
    return getUserSetting(userSettings.getState().settings, name);
  };

  /** Shows right away. `delay` is for something that changes many times in a row. */
  const set = <Name extends UserSettingName>(name: Name, value: UserSettingValue<Name>, delay?: number) => {
    const definition = settingDefinitions[name] as unknown as SettingDefinition<UserSettingValue<Name>>;

    editor.edit('settings', definition.section, (section) => definition.set(section as never, value), {
      delay: delay ?? definition.delay,
    });
  };

  dispatcher.subscribe('READY', ({ userSettings: settings }) => {
    // Discord sends notifications and emails by the time of day.
    const offset = new Date().getTimezoneOffset();

    if (settings.localization?.timezoneOffset?.value !== offset) {
      set('timezoneOffset', offset, SaveDelay.Automatic);
    }
  });

  return {
    ...editor,
    ...createStatusActions(context, editor),
    ...createFavoriteActions(context, editor),
    ...favoriteChannels,
    ...createFavoriteThreadActions(context, favoriteChannels),
    ...createSuggestedChannelActions(editor),
    ...createEntranceSoundActions(editor),
    ...createRaidAlertActions(editor),
    recordUse: createUseRecorder(context, editor),
    get,
    set,

    setTheme: (theme: AccountTheme) => {
      editor.edit('settings', 'appearance', (appearance) => setAccountTheme(appearance, theme));
    },
  };
};

export type SettingsActions = ReturnType<typeof createSettingsActions>;
