import { keybinds, type Keybind } from '@discord/settings';
import { isGlobal, runKeybind, UNASSIGNED } from './actions';
import { isBuiltInShortcut } from './conflicts';
import { setGlobalShortcuts } from './globalShortcuts';
import { watchPressedKeys } from './pressedKeys';

let isPaused = false;

const getActive = () => {
  return isPaused
    ? []
    : keybinds
        .get('list')
        .filter(({ isEnabled, action, shortcut }) => isEnabled && action !== UNASSIGNED && shortcut.length > 0);
};

const includesAll = (keys: string[], wanted: string[]) => wanted.every((key) => keys.includes(key));

/** Ctrl and M isn't meant when Ctrl, Shift and M has something too. */
const isPartOfAnother = ({ shortcut }: Keybind, others: Keybind[]) => {
  return others.some((other) => other.shortcut.length > shortcut.length && includesAll(other.shortcut, shortcut));
};

const onPress = (key: string, pressed: string[], event: Event) => {
  const matches = getActive().filter(({ shortcut }) => shortcut.includes(key) && includesAll(pressed, shortcut));

  for (const keybind of matches.filter((match) => !isPartOfAnother(match, matches))) {
    // What the client has for the same keys leaves it alone then.
    if (isBuiltInShortcut(keybind.shortcut)) {
      event.preventDefault();
    }

    runKeybind(keybind);
  }
};

/** In milliseconds. Keybinds with the same last key are pressed right after each other. */
const SAME_PRESS = 10;

let pressedIds: string[] = [];

const runPressed = () => {
  const matches = getActive().filter(({ id }) => pressedIds.includes(id));

  pressedIds = [];
  matches.filter((match) => !isPartOfAnother(match, matches)).forEach(runKeybind);
};

const onGlobalPress = (id: string) => {
  if (pressedIds.length === 0) {
    setTimeout(runPressed, SAME_PRESS);
  }

  pressedIds.push(id);
};

const updateGlobalShortcuts = () => {
  setGlobalShortcuts('keybinds', {
    shortcuts: getActive()
      .filter(isGlobal)
      .map(({ id, shortcut }) => ({ id, keys: shortcut })),

    isAlways: false,
    onChange: (id, isPressed) => isPressed && onGlobalPress(id),
  });
};

/** Stops them while the user changes them. Returns what turns them on again. */
export const pauseKeybinds = () => {
  isPaused = true;
  updateGlobalShortcuts();

  return () => {
    isPaused = false;
    updateGlobalShortcuts();
  };
};

/** Only in the desktop app, like in Discord. Call it once. */
export const startKeybinds = () => {
  if (!window.desktop) {
    return;
  }

  watchPressedKeys({ onPress });
  updateGlobalShortcuts();
  keybinds.subscribe('list', updateGlobalShortcuts);
};
