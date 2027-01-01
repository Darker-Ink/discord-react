import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { data } from '@settings/definitions';

/** Keys the user picked for something the client can do. */
export interface Keybind {
  id: string;

  /** The id of what it does. */
  action: string;

  /** Names of keys, like `ctrl` and `m`. Empty until they're recorded. */
  shortcut: string[];

  isEnabled: boolean;

  /** Where "Switch To Voice Channel" goes. */
  channelId?: string;
}

const isKeybind = (value: unknown): value is Keybind => {
  const { id, action, shortcut, isEnabled } = (value ?? {}) as Partial<Keybind>;

  return (
    typeof id === 'string' &&
    typeof action === 'string' &&
    typeof isEnabled === 'boolean' &&
    Array.isArray(shortcut) &&
    shortcut.every((key) => typeof key === 'string')
  );
};

export const keybinds = defineSettings({
  id: 'keybinds',
  title: t.KEYBINDS,
  hasOwnPage: true,
  settings: {
    list: data<Keybind[]>({
      default: [],
      isValid: (value): value is Keybind[] => Array.isArray(value) && value.every(isKeybind),
    }),
  },
});
