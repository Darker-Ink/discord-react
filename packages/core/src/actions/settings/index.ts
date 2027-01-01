import { Opcode, SaveDelay } from '@core/constants';
import {
  getOwnPresence,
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
import { createFavoriteActions } from './favorites';
import { createStatusActions } from './status';

export type { NewCustomStatus, SettableStatus } from './status';

export const createSettingsActions = (context: ActionContext) => {
  const { gateway, dispatcher, stores } = context;
  const { userSettings } = stores;
  const editor = createSettingsEditor(context);

  let sentPresence = '';

  /** Every session tells the gateway its own presence, also when the status was changed somewhere else. */
  const sendPresence = () => {
    const presence = getOwnPresence(userSettings.getState().settings);
    const serialized = JSON.stringify(presence);

    if (serialized !== sentPresence) {
      sentPresence = serialized;
      gateway.send(Opcode.PresenceUpdate, { ...presence, since: 0, afk: false });
    }
  };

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
    // The gateway starts with the saved status.
    sentPresence = JSON.stringify(getOwnPresence(settings));

    // Discord sends notifications and emails by the time of day.
    const offset = new Date().getTimezoneOffset();

    if (settings.localization?.timezoneOffset?.value !== offset) {
      set('timezoneOffset', offset, SaveDelay.Automatic);
    }
  });

  userSettings.subscribe(({ settings }, { settings: previous }) => {
    if (settings && previous && settings.status !== previous.status) {
      sendPresence();
    }
  });

  return {
    ...editor,
    ...createStatusActions(context, editor),
    ...createFavoriteActions(context, editor),
    recordUse: createUseRecorder(context, editor),
    get,
    set,

    setTheme: (theme: AccountTheme) => {
      editor.edit('settings', 'appearance', (appearance) => setAccountTheme(appearance, theme));
    },
  };
};
