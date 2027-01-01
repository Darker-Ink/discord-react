import { hasAnyModalOpen, isMac } from 'discord-mana';
import { watchWindows } from '@/features/popout-windows';
import { toggleSoundboard } from '@/features/soundboard';
import { focusSearch } from '@/features/search';
import { client } from '@/shared/lib/client';

const startSearch = (options: { fillsChannel: boolean }) => {
  if (!hasAnyModalOpen()) {
    focusSearch(options);
  }
};

/** The ones that work everywhere, also while the user types. Every one of them has Ctrl, or Command on a Mac. */
const SHORTCUTS: Record<string, () => void> = {
  'shift+m': () => client.voice.toggleSelfMute(),
  'shift+d': () => client.voice.toggleSelfDeaf(),
  'shift+b': toggleSoundboard,
  f: () => startSearch({ fillsChannel: true }),
  'shift+f': () => startSearch({ fillsChannel: false }),
};

const getShortcut = ({ altKey, shiftKey, code }: KeyboardEvent) =>
  [altKey && 'alt', shiftKey && 'shift', code.replace(/^Key/, '').toLowerCase()].filter(Boolean).join('+');

const onKeyDown = (event: KeyboardEvent) => {
  const isMod = isMac() ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
  const action = isMod && SHORTCUTS[getShortcut(event)];

  if (action && !event.defaultPrevented) {
    event.preventDefault();

    if (!event.repeat) {
      action();
    }
  }
};

/** Call it once. The user's own keybinds come first. */
export const startBuiltInShortcuts = () =>
  watchWindows((view, signal) => view.addEventListener('keydown', onKeyDown, { signal }));
