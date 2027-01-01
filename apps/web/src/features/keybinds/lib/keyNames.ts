import { isMac } from 'discord-mana';

const NAMED_KEYS: Record<string, string> = {
  AltLeft: 'alt',
  AltRight: 'right alt',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  Backspace: 'backspace',
  CapsLock: 'caps lock',
  ContextMenu: 'menu',
  ControlLeft: 'ctrl',
  ControlRight: 'right ctrl',
  Delete: 'delete',
  End: 'end',
  Enter: 'enter',
  Escape: 'esc',
  Home: 'home',
  Insert: 'insert',
  MetaLeft: 'meta',
  MetaRight: 'right meta',
  NumLock: 'num lock',
  NumpadAdd: 'numpad +',
  NumpadDecimal: 'numpad .',
  NumpadDivide: 'numpad /',
  NumpadEnter: 'numpad enter',
  NumpadEqual: 'numpad =',
  NumpadMultiply: 'numpad *',
  NumpadSubtract: 'numpad -',
  PageDown: 'page down',
  PageUp: 'page up',
  Pause: 'break',
  PrintScreen: 'print screen',
  ScrollLock: 'scroll lock',
  ShiftLeft: 'shift',
  ShiftRight: 'right shift',
  Space: 'space',
  Tab: 'tab',
};

const SYMBOL_KEYS: Record<string, string> = {
  Backquote: '`',
  Backslash: '\\',
  BracketLeft: '[',
  BracketRight: ']',
  Comma: ',',
  Equal: '=',
  Minus: '-',
  Period: '.',
  Quote: "'",
  Semicolon: ';',
  Slash: '/',
};

/** What Macs write for a key. */
const MAC_SYMBOLS: Record<string, string> = {
  alt: '⌥',
  backspace: '⌫',
  ctrl: '⌃',
  down: '↓',
  end: '↘',
  enter: '↵',
  esc: '⎋',
  home: '↖',
  left: '←',
  meta: '⌘',
  'right alt': 'right ⌥',
  'right ctrl': 'right ⌃',
  'right meta': 'right ⌘',
  'right shift': 'right ⇧',
  right: '→',
  shift: '⇧',
  space: '␣',
  tab: '⇥',
  up: '↑',
};

const MODIFIER = /^(right )?(shift|ctrl|alt|meta)$/;

export const isModifier = (key: string) => MODIFIER.test(key);

const isLetter = (key: string) => key.length === 1 && key.toLowerCase() !== key.toUpperCase();

/**
 * The name of the key that was pressed. Letters are the ones of the keyboard's language, and everything else is the same
 * with and without Shift.
 */
export const getKeyName = ({ code, key }: KeyboardEvent): string | null => {
  const [, digit] = /^Digit(\d)$/.exec(code) ?? [];
  const [, numpadDigit] = /^Numpad(\d)$/.exec(code) ?? [];
  const [, letter] = /^Key([A-Z])$/.exec(code) ?? [];

  if (letter) {
    return (isLetter(key) ? key : letter).toLowerCase();
  }

  if (/^F\d+$/.test(code)) {
    return code.toLowerCase();
  }

  return digit ?? (numpadDigit && `numpad ${numpadDigit}`) ?? NAMED_KEYS[code] ?? SYMBOL_KEYS[code] ?? null;
};

/** Only the middle button and the ones at the side, because the others are for clicking. */
export const getButtonName = ({ button }: MouseEvent) => (button === 1 || button > 2 ? `mouse${button + 1}` : null);

/** Like "CTRL + M". */
export const formatShortcut = (shortcut: string[]) =>
  shortcut
    .map((key) => (isMac() && MAC_SYMBOLS[key]) || key)
    .join(' + ')
    .toUpperCase();
