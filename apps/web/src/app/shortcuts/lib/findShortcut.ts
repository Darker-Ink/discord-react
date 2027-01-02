import { isMac } from 'discord-mana';
import { getKeyName } from '@/features/keybinds';
import { SHORTCUT_KEYS, type ShortcutId } from '@/shared/lib/shortcutKeys';

/** Browsers use these themselves. */
const BROWSER_KEYS = new Set([
  ...SHORTCUT_KEYS.jumpToServer,
  'mod+[',
  'mod+]',
  'mod+shift+[',
  'mod+shift+]',
  'ctrl+tab',
  'ctrl+shift+tab',
  'mod+t',
  'mod+shift+t',
]);

const toId = (modifiers: string[], key: string) => [...modifiers.toSorted(), key].join('+');

const parseKeys = (keys: string) => {
  const parts = keys.replace('mod', isMac() ? 'meta' : 'ctrl').split('+');

  return toId(parts.slice(0, -1), parts.at(-1)!);
};

/** What's pressed to what it's for, and how that's written in the list. */
const shortcuts = new Map(
  Object.entries(SHORTCUT_KEYS)
    .flatMap(([id, all]) => all.map((keys) => ({ id: id as ShortcutId, keys })))
    .filter(({ keys }) => window.desktop || !BROWSER_KEYS.has(keys))
    .map((shortcut) => [parseKeys(shortcut.keys), shortcut]),
);

/** Letters of other alphabets count as the one that's in the same place. */
const getPressedKey = (event: KeyboardEvent) => {
  const [, letter] = /^Key([A-Z])$/.exec(event.code) ?? [];

  return letter && !/^[a-z]$/i.test(event.key)
    ? letter.toLowerCase()
    : getKeyName(event)?.replace('numpad ', '').replace('page ', 'page');
};

/** The shortcut for the keys that are down. */
export const findShortcut = (event: KeyboardEvent) => {
  const { altKey, ctrlKey, metaKey, shiftKey } = event;
  const modifiers = Object.entries({ alt: altKey, ctrl: ctrlKey, meta: metaKey, shift: shiftKey });
  const key = getPressedKey(event);

  return key
    ? shortcuts.get(
        toId(
          modifiers.flatMap(([name, isDown]) => (isDown ? [name] : [])),
          key,
        ),
      )
    : undefined;
};
