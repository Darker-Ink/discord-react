import { isMac } from 'discord-mana';
import { SHORTCUT_GROUPS } from '@/shared/lib/keyboardShortcuts';

const NAVIGATION_KEYS = new Set(['tab', 'shift+tab', 'down', 'up', 'left', 'right', 'home', 'end']);

/** The list of shortcuts has other names for some keys. */
const OTHER_NAMES: Record<string, string> = {
  escape: 'esc',
  meta: 'cmd',
  'page down': 'pagedown',
  'page up': 'pageup',
  return: 'enter',
  spacebar: 'space',
};

const toId = (keys: string[]) =>
  keys
    .map((key) => key.replace(/^right /, ''))
    .map((key) => (key === 'mod' ? (isMac() ? 'cmd' : 'ctrl') : (OTHER_NAMES[key] ?? key)))
    .toSorted()
    .join('+');

const { navigation, chat, voiceAndVideo, miscellaneous } = SHORTCUT_GROUPS;

/** The ones that work everywhere, and not only on a message or while dragging. */
const BUILT_IN = new Set(
  [navigation, chat, voiceAndVideo, miscellaneous].flatMap(({ shortcuts }) =>
    shortcuts.flatMap(({ keys }) => keys.map((key) => toId(key.split('+')))),
  ),
);

/** The client itself has something for these keys. */
export const isBuiltInShortcut = (shortcut: string[]) => BUILT_IN.has(toId(shortcut));

/** They move the focus with the keyboard. */
export const isNavigationShortcut = (shortcut: string[]) => NAVIGATION_KEYS.has(shortcut.join('+'));
