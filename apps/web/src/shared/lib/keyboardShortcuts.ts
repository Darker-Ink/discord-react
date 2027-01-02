import { t, type PlainMessage } from '@discord/i18n';
import { SHORTCUT_KEYS, type ShortcutId } from './shortcutKeys';

export interface KeyboardShortcut {
  description: PlainMessage;

  /** Keys joined with a plus. `mod` is Command on a Mac and Ctrl everywhere else. */
  keys: string[];
}

export interface ShortcutGroup {
  title: PlainMessage;
  description?: PlainMessage;
  shortcuts: KeyboardShortcut[];
}

/** The first ones that each of them has. */
export const firstKeys = (...ids: ShortcutId[]) => ids.map((id) => SHORTCUT_KEYS[id][0]);

export const SHORTCUT_GROUPS = {
  messages: {
    title: t.USER_SETTINGS_KEYBINDS_MESSAGE_SECTION_TITLE,
    description: t.USER_SETTINGS_KEYBINDS_MESSAGE_DESCRIPTION,

    shortcuts: [
      { description: t.EDIT_MESSAGE, keys: ['e'] },
      { description: t.DELETE_MESSAGE, keys: ['backspace'] },
      { description: t.PIN_MESSAGE, keys: ['p'] },
      { description: t.ADD_REACTION, keys: ['plus'] },
      { description: t.MESSAGE_ACTION_REPLY, keys: ['r'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_FORWARD_MESSAGE, keys: ['f'] },
      { description: t.SPEAK_MESSAGE, keys: ['s'] },
      { description: t.COPY_TEXT, keys: ['mod+c'] },
      { description: t.MARK_UNREAD, keys: ['alt+enter'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_FOCUS_TEXT_AREA, keys: ['escape'] },
    ],
  },

  navigation: {
    title: t.USER_SETTINGS_KEYBINDS_NAVIGATION_SECTION_TITLE,

    shortcuts: [
      { description: t.KEYBIND_DESCRIPTION_MODAL_NAVIGATE_SERVERS, keys: firstKeys('previousServer', 'nextServer') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_NAVIGATE_CHANNELS, keys: firstKeys('previousChannel', 'nextChannel') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_NAVIGATE_BACK_FORWARD, keys: firstKeys('goBack', 'goForward') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_UNREAD_CHANNELS, keys: firstKeys('previousUnread', 'nextUnread') },
      {
        description: t.KEYBIND_DESCRIPTION_MODAL_UNREAD_MENTION_CHANNELS,
        keys: firstKeys('previousMention', 'nextMention'),
      },
      { description: t.KEYBIND_DESCRIPTION_MODAL_NAVIGATE_TO_CALL, keys: firstKeys('showCall') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_PREVIOUS_GUILD, keys: firstKeys('previousPlace') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_QUICKSWITCHER, keys: firstKeys('openQuickSwitcher') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CREATE_GUILD, keys: firstKeys('createServer') },
    ],
  },

  dragAndDrop: {
    title: t.USER_SETTINGS_KEYBINDS_DND_SECTION_TITLE,
    description: t.USER_SETTINGS_KEYBINDS_DND_DESCRIPTION,

    shortcuts: [
      { description: t.DND_OPERATION_LABEL_START, keys: ['mod+d'] },
      { description: t.DND_OPERATION_LABEL_MOVE, keys: ['up', 'down'] },
      { description: t.DND_OPERATION_LABEL_DROP, keys: ['spacebar', 'enter'] },
      { description: t.DND_OPERATION_LABEL_CANCEL, keys: ['esc'] },
    ],
  },

  chat: {
    title: t.USER_SETTINGS_KEYBINDS_CHAT_SECTION_TITLE,

    shortcuts: [
      { description: t.KEYBIND_DESCRIPTION_MODAL_MARK_SERVER_READ, keys: firstKeys('readServer') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_MARK_CHANNEL_READ, keys: firstKeys('readChannel') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CREATE_DM_GROUP, keys: firstKeys('createMessage') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CREATE_THREAD, keys: firstKeys('createThread') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_PINS, keys: firstKeys('togglePins') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_INBOX, keys: firstKeys('toggleInbox') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_MARK_TOP_INBOX_CHANNEL_READ, keys: firstKeys('readTopUnread') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_USERS, keys: firstKeys('toggleMembers') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH_EMOJIS, keys: firstKeys('toggleEmojis') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH_GIFS, keys: firstKeys('toggleGifs') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH_STICKERS, keys: firstKeys('toggleStickers') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SCROLL_CHAT, keys: firstKeys('scrollUp', 'scrollDown') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_JUMP_TO_FIRST_UNREAD, keys: firstKeys('jumpToFirstUnread') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_FOCUS_TEXT_AREA, keys: ['any-character'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_UPLOAD_FILE, keys: firstKeys('uploadFile') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_COPY_CHANNEL_LINK, keys: firstKeys('copyChannelLink') },
    ],
  },

  voiceAndVideo: {
    title: t.USER_SETTINGS_KEYBINDS_VOICE_AND_VIDEO_SECTION_TITLE,

    shortcuts: [
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_MUTE, keys: firstKeys('toggleMute') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_DEAFEN, keys: firstKeys('toggleDeafen') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CALL_ACCEPT, keys: firstKeys('acceptCall') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CALL_DECLINE, keys: firstKeys('readChannel') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CALL_START, keys: firstKeys('startCall') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH_SOUNDBOARD, keys: firstKeys('toggleSoundboard') },
    ],
  },

  miscellaneous: {
    title: t.USER_SETTINGS_KEYBINDS_MISCELLANEOUS_SECTION_TITLE,

    shortcuts: [
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_HELP, keys: firstKeys('openHelp') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH, keys: firstKeys('search') },
      { description: t.KEYBIND_DESCRIPTION_MODAL_OPEN_CONTEXT_MENU, keys: firstKeys('openContextMenu') },
      { description: t.USER_SETTINGS_KEYBIND_VIBE_WITH_WUMPUS_DESCRIPTION, keys: ['mod+alt+shift+w'] },
    ],
  },
} satisfies Record<string, ShortcutGroup>;
