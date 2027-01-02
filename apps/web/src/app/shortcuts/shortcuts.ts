import { messages } from '@discord/settings';
import { hasAnyModalOpen } from 'discord-mana';
import { openHelp } from '@/app/openHelp';
import { toggleKeyboardShortcuts, toggleQuickSwitcher } from '@/features/account';
import { toggleCallChat } from '@/features/call';
import { openNewMessage } from '@/features/dms';
import { openCreateServer } from '@/features/guilds';
import { readTopUnread } from '@/features/inbox';
import { focusSearch } from '@/features/search';
import { hasLayer } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { toggleInbox } from '@/shared/lib/inbox';
import { getOpenChannelId, getOpenGuildId } from '@/shared/lib/routes';
import type { ShortcutId } from '@/shared/lib/shortcutKeys';
import { runShortcutTarget } from '@/shared/lib/shortcutTargets';
import { copyChannelLink, createThread } from './actions/channel';
import { openContextMenu } from './actions/openContextMenu';
import { returnToVoice, showCall } from './navigation/voice';
import type { Shortcut } from './lib/types';
import { openPlace } from './navigation/openPlace';
import { jumpToServer, stepServer, toggleCategories, togglePreviousPlace } from './navigation/servers';
import { stepUnread } from './navigation/unreads';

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
  toggleCategories: { run: toggleCategories },
  createServer: { run: () => void openCreateServer() },

  readServer: {
    run: (event) => {
      const guildId = getOpenGuildId();

      if (guildId && client.stores.guildUnreads.getState().unreads[guildId]?.isUnread) {
        void client.readStates.markGuildsRead([guildId]);
        runShortcutTarget('readServer', event);
      }
    },
  },

  createMessage: {
    run: () => {
      if (getOpenGuildId()) {
        openPlace(null);
      }

      void openNewMessage();
    },
  },

  // The settings and modals scroll by themselves.
  scrollUp: { canRepeat: true, run: whenVisible((event) => runShortcutTarget('scrollUp', event)) },
  scrollDown: { canRepeat: true, run: whenVisible((event) => runShortcutTarget('scrollDown', event)) },
  jumpToFirstUnread: createTargetShortcut('jumpToFirstUnread'),

  previousPlace: { run: togglePreviousPlace },

  previousChannel: createTargetShortcut('previousChannel', { canRepeat: true }),
  nextChannel: createTargetShortcut('nextChannel', { canRepeat: true }),
  previousUnread: { canRepeat: true, run: () => stepUnread(-1, { isForMentions: false }) },
  nextUnread: { canRepeat: true, run: () => stepUnread(1, { isForMentions: false }) },
  previousMention: { canRepeat: true, run: () => stepUnread(-1, { isForMentions: true }) },
  nextMention: { canRepeat: true, run: () => stepUnread(1, { isForMentions: true }) },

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

  togglePins: { run: whenVisible((event) => void runShortcutTarget('togglePins', event)) },

  toggleMembers: {
    run: (event) => {
      if (!toggleCallChat(getOpenChannelId() ?? '')) {
        runShortcutTarget('toggleMembers', event);
      }
    },
  },

  createThread: { run: createThread },
  uploadFile: createTargetShortcut('uploadFile'),
  copyChannelLink: { run: copyChannelLink },
  openContextMenu: { run: openContextMenu },

  toggleInbox: { run: whenVisible(toggleInbox) },
  readTopUnread: { run: readTopUnread },
  search: { run: whenVisible((_event, keys) => focusSearch({ fillsChannel: !keys.includes('shift') })) },

  toggleMute: { isForPopouts: true, run: () => client.voice.toggleSelfMute() },
  toggleDeafen: { isForPopouts: true, run: () => client.voice.toggleSelfDeaf() },
  // Before the message box, which sends with it.
  acceptCall: { isFirst: true, run: (event) => runShortcutTarget('acceptCall', event) },
  startCall: { run: (event) => runShortcutTarget('startCall', event) },
  showCall: { run: showCall },
  returnToVoice: { run: returnToVoice },
  toggleSoundboard: { run: (event) => runShortcutTarget('toggleSoundboard', event) },

  toggleShortcuts: { isForPopouts: true, run: toggleKeyboardShortcuts },
  openHelp: { run: openHelp },
};
