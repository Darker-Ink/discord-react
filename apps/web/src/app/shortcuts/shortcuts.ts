import { messages } from '@discord/settings';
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
import { jumpToServer, stepServer, togglePreviousPlace } from './navigation/servers';

const isCovered = () => hasLayer() || hasAnyModalOpen();

/** For what has no meaning under the settings or a modal. */
const whenVisible = (run: Shortcut['run']): Shortcut['run'] => {
  return (event, keys) => !isCovered() && run(event, keys);
};

/** For what's on the screen and does it itself. */
const createTargetShortcut = (id: ShortcutId, options?: Omit<Shortcut, 'run'>): Shortcut => ({
  ...options,
  run: (event) => void runShortcutTarget(id, event),
});

const createReplyShortcut = (id: ShortcutId): Shortcut => ({
  canRepeat: true,
  isForPopouts: true,
  run: (event) => messages.get('quickReplies') && !isCovered() && runShortcutTarget(id, event),
});

const createPickerShortcut = (id: ShortcutId): Shortcut => ({
  isForPopouts: true,
  run: (event) => !hasLayer() && runShortcutTarget(id, event),
});

export const SHORTCUTS: Partial<Record<ShortcutId, Shortcut>> = {
  previousServer: { canRepeat: true, run: () => stepServer(-1) },
  nextServer: { canRepeat: true, run: () => stepServer(1) },
  jumpToServer: { run: (_event, keys) => jumpToServer(Number(keys.at(-1))) },
  previousPlace: { run: togglePreviousPlace },

  previousChannel: createTargetShortcut('previousChannel', { canRepeat: true }),
  nextChannel: createTargetShortcut('nextChannel', { canRepeat: true }),
  goBack: { run: () => history.back() },
  goForward: { run: () => history.forward() },

  openQuickSwitcher: {
    run: () => {
      if (!hasLayer()) {
        toggleQuickSwitcher();
      }
    },
  },

  replyUp: createReplyShortcut('replyUp'),
  replyDown: createReplyShortcut('replyDown'),
  editUp: createReplyShortcut('editUp'),
  editDown: createReplyShortcut('editDown'),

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
