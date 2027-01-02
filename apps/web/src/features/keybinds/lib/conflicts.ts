import { isMac } from 'discord-mana';
import { SHORTCUT_KEYS } from '@/shared/lib/shortcutKeys';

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

const BUILT_IN = new Set(
  Object.values(SHORTCUT_KEYS)
    .flat()
    .map((keys) => toId(keys.split('+'))),
);

/** The client itself has something for these keys. */
export const isBuiltInShortcut = (shortcut: string[]) => BUILT_IN.has(toId(shortcut));

/** They move the focus with the keyboard. */
export const isNavigationShortcut = (shortcut: string[]) => NAVIGATION_KEYS.has(shortcut.join('+'));
