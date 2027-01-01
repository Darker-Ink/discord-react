import { keybinds, type Keybind } from '@discord/settings';
import { toAccelerator } from './accelerators';
import { runKeybind, UNASSIGNED } from './actions';
import { isBuiltInShortcut } from './conflicts';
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

/** The system listens for these while another app is in front. */
const updateGlobalShortcuts = () => {
  const shortcuts = getActive().flatMap(({ id, shortcut }) => {
    const accelerator = toAccelerator(shortcut);

    return accelerator ? { id, accelerator } : [];
  });

  window.desktop?.shortcuts.set(shortcuts);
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
  const { desktop } = window;

  if (!desktop) {
    return;
  }

  watchPressedKeys({ onPress });
  updateGlobalShortcuts();
  keybinds.subscribe('list', updateGlobalShortcuts);

  desktop.shortcuts.onPress((id) => {
    const keybind = getActive().find((other) => other.id === id);

    if (keybind) {
      runKeybind(keybind);
    }
  });
};
