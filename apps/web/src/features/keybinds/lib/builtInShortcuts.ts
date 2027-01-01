import { hasAnyModalOpen, isMac } from 'discord-mana';
import { watchWindows } from '@/features/popout-windows';
import { hasLayer } from '@/features/settings';
import { toggleSoundboard } from '@/features/soundboard';
import { focusSearch } from '@/features/search';
import { readTopUnread } from '@/features/inbox';
import { client } from '@/shared/lib/client';
import { toggleInbox } from '@/shared/lib/inbox';

const startSearch = (options: { fillsChannel: boolean }) => {
  if (!hasAnyModalOpen()) {
    focusSearch(options);
  }
};

const switchInbox = () => {
  if (!hasAnyModalOpen() && !hasLayer()) {
    toggleInbox();
  }
};

/** The ones that work everywhere, also while the user types. Every one of them has Ctrl, or Command on a Mac. */
const SHORTCUTS: Record<string, () => void> = {
  'shift+m': () => client.voice.toggleSelfMute(),
  'shift+d': () => client.voice.toggleSelfDeaf(),
  'shift+b': toggleSoundboard,
  f: () => startSearch({ fillsChannel: true }),
  i: switchInbox,
  'shift+e': readTopUnread,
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
