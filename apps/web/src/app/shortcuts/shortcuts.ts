import { hasAnyModalOpen } from 'discord-mana';
import { openHelp } from '@/app/openHelp';
import { toggleKeyboardShortcuts, toggleQuickSwitcher } from '@/features/account';
import { readTopUnread } from '@/features/inbox';
import { focusSearch } from '@/features/search';
import { hasLayer } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { toggleInbox } from '@/shared/lib/inbox';
import type { ShortcutId } from '@/shared/lib/shortcutKeys';
import { runShortcutTarget } from '@/shared/lib/shortcutTargets';
import type { Shortcut } from './lib/types';

const isCovered = () => hasLayer() || hasAnyModalOpen();

/** For what has no meaning under the settings or a modal. */
const whenVisible = (run: Shortcut['run']): Shortcut['run'] => {
  return (event, keys) => !isCovered() && run(event, keys);
};

const createPickerShortcut = (id: ShortcutId): Shortcut => ({
  isForPopouts: true,
  run: (event) => !hasLayer() && runShortcutTarget(id, event),
});

export const SHORTCUTS: Partial<Record<ShortcutId, Shortcut>> = {
  goBack: { run: () => history.back() },
  goForward: { run: () => history.forward() },

  openQuickSwitcher: {
    run: () => {
      if (!hasLayer()) {
        toggleQuickSwitcher();
      }
    },
  },

  toggleEmojis: createPickerShortcut('toggleEmojis'),
  toggleGifs: createPickerShortcut('toggleGifs'),
  toggleStickers: createPickerShortcut('toggleStickers'),

  toggleInbox: { run: whenVisible(toggleInbox) },
  readTopUnread: { run: readTopUnread },
  search: { run: whenVisible((_event, keys) => focusSearch({ fillsChannel: !keys.includes('shift') })) },

  toggleMute: { isForPopouts: true, run: () => client.voice.toggleSelfMute() },
  toggleDeafen: { isForPopouts: true, run: () => client.voice.toggleSelfDeaf() },
  toggleSoundboard: { run: (event) => runShortcutTarget('toggleSoundboard', event) },

  toggleShortcuts: { isForPopouts: true, run: toggleKeyboardShortcuts },
  openHelp: { run: openHelp },
};
