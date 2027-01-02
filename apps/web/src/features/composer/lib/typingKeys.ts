const TYPING_TARGETS = 'input, textarea, select, [contenteditable="true"]';

/** Enter and Space press these. */
const PRESSED_TARGETS = [
  'button',
  'checkbox',
  'link',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'radio',
]
  .concat('switch', 'tab', 'treeitem')
  .map((role) => `[role="${role}"]`)
  .concat('button:not([role])', 'a[href]:not([role])')
  .join(', ');

/** They scroll, move the focus or change what other keys do. So do F1 and everything else with a name like it. */
const OTHER_KEYS = new Set([
  ...[
    'Alt',
    'AltGraph',
    'CapsLock',
    'Control',
    'Fn',
    'FnLock',
    'Hyper',
    'Meta',
    'NumLock',
    'OS',
    'ScrollLock',
    'Shift',
  ],
  ...['Super', 'Symbol', 'SymbolLock', 'Accept', 'ContextMenu', 'Find', 'ZoomIn', 'ZoomOut'],
  ...['PageDown', 'PageUp', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
]);

const OTHER_KEY_NAMES = /^(F\d+|Channel.+|Media.+|Audio.+|Volume.+)$/;

const isPaste = ({ key, ctrlKey, metaKey }: KeyboardEvent) => (ctrlKey || metaKey) && key.toLowerCase() === 'v';

/** Not behind a full screen layer, and only when the user may write there. */
export const canFocusEditor = (document: Document) =>
  [...document.querySelectorAll('[data-slate-editor][contenteditable="true"]')].some(
    (node) => !node.closest('[inert]'),
  );

/** If a key that was pressed while something else had the focus is for the input. */
export const isForEditor = (event: KeyboardEvent, { activeElement, body }: Document, isKeyboardMode: boolean) => {
  const { key, ctrlKey, metaKey } = event;

  if (activeElement?.closest(TYPING_TARGETS) || OTHER_KEYS.has(key) || OTHER_KEY_NAMES.test(key)) {
    return false;
  }

  if ((key === 'Enter' || key === ' ') && activeElement?.matches(PRESSED_TARGETS)) {
    return false;
  }

  // Everything else is for what the user went to with the keyboard.
  if (isKeyboardMode && activeElement !== body && !/^[a-z0-9]$/i.test(key)) {
    return false;
  }

  return isPaste(event) || (!ctrlKey && !metaKey);
};
