const MODIFIERS = new Map([
  ['ctrl', 'Control'],
  ['shift', 'Shift'],
  ['alt', 'Alt'],
  ['meta', 'Super'],
]);

const KEYS: Record<string, string> = {
  backspace: 'Backspace',
  'caps lock': 'Capslock',
  delete: 'Delete',
  down: 'Down',
  end: 'End',
  enter: 'Return',
  esc: 'Escape',
  home: 'Home',
  insert: 'Insert',
  left: 'Left',
  'num lock': 'Numlock',
  'numpad *': 'nummult',
  'numpad +': 'numadd',
  'numpad -': 'numsub',
  'numpad .': 'numdec',
  'numpad /': 'numdiv',
  'page down': 'PageDown',
  'page up': 'PageUp',
  'print screen': 'PrintScreen',
  right: 'Right',
  'scroll lock': 'Scrolllock',
  space: 'Space',
  tab: 'Tab',
  up: 'Up',
};

const toKey = (key: string) => {
  const [, digit] = /^numpad (\d)$/.exec(key) ?? [];

  if (digit) {
    return `num${digit}`;
  }

  if (/^f\d+$/.test(key) || /^[!-~]$/.test(key)) {
    return key.toUpperCase();
  }

  return KEYS[key];
};

/**
 * How Electron writes a shortcut that works behind other windows, or null when it can't be one. Other apps don't get
 * these keys anymore, so it has to have more than a key people type with.
 */
export const toAccelerator = (shortcut: string[]): string | null => {
  const names = shortcut.map((key) => key.replace(/^right /, ''));
  const modifiers = names.filter((key) => MODIFIERS.has(key));
  const [key, ...others] = names.filter((name) => !MODIFIERS.has(name));
  const accelerator = key && toKey(key);
  const isTyped = modifiers.length === 0 && !/^(f\d+|numpad .+|print screen|scroll lock)$/.test(key ?? '');

  if (!accelerator || others.length > 0 || isTyped) {
    return null;
  }

  return [...modifiers.map((name) => MODIFIERS.get(name)), accelerator].join('+');
};
