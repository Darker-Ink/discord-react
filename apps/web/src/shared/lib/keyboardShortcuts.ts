import { t, type PlainMessage } from '@discord/i18n';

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

const IS_MAC = navigator.userAgent.includes('Mac OS');

const HISTORY_KEYS = IS_MAC ? ['mod+[', 'mod+]'] : ['alt+left', 'alt+right'];

/** Opens the list of shortcuts. */
export const SHORTCUTS_LIST_KEYS = 'mod+/';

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
      { description: t.KEYBIND_DESCRIPTION_MODAL_NAVIGATE_SERVERS, keys: ['mod+alt+up', 'mod+alt+down'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_NAVIGATE_CHANNELS, keys: ['alt+up', 'alt+down'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_NAVIGATE_BACK_FORWARD, keys: HISTORY_KEYS },
      { description: t.KEYBIND_DESCRIPTION_MODAL_UNREAD_CHANNELS, keys: ['alt+shift+up', 'alt+shift+down'] },
      {
        description: t.KEYBIND_DESCRIPTION_MODAL_UNREAD_MENTION_CHANNELS,
        keys: ['mod+shift+alt+up', 'mod+shift+alt+down'],
      },
      { description: t.KEYBIND_DESCRIPTION_MODAL_NAVIGATE_TO_CALL, keys: ['mod+shift+alt+v'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_PREVIOUS_GUILD, keys: ['mod+alt+right'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_QUICKSWITCHER, keys: ['mod+k'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CREATE_GUILD, keys: ['mod+shift+n'] },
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
      { description: t.KEYBIND_DESCRIPTION_MODAL_MARK_SERVER_READ, keys: ['shift+esc'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_MARK_CHANNEL_READ, keys: ['esc'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CREATE_DM_GROUP, keys: ['mod+shift+t'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CREATE_THREAD, keys: ['mod+shift+alt+n'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_PINS, keys: ['mod+p'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_INBOX, keys: ['mod+i'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_MARK_TOP_INBOX_CHANNEL_READ, keys: ['mod+shift+e'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_USERS, keys: ['mod+u'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH_EMOJIS, keys: ['mod+e'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH_GIFS, keys: ['mod+g'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH_STICKERS, keys: ['mod+s'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SCROLL_CHAT, keys: ['pageup', 'pagedown'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_JUMP_TO_FIRST_UNREAD, keys: ['shift+pageup'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_FOCUS_TEXT_AREA, keys: ['any-character'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_UPLOAD_FILE, keys: ['mod+shift+u'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_COPY_CHANNEL_LINK, keys: ['mod+shift+l'] },
    ],
  },

  voiceAndVideo: {
    title: t.USER_SETTINGS_KEYBINDS_VOICE_AND_VIDEO_SECTION_TITLE,

    shortcuts: [
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_MUTE, keys: ['mod+shift+m'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_DEAFEN, keys: ['mod+shift+d'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CALL_ACCEPT, keys: ['mod+return'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CALL_DECLINE, keys: ['esc'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_CALL_START, keys: ["ctrl+'"] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH_SOUNDBOARD, keys: ['mod+shift+b'] },
    ],
  },

  miscellaneous: {
    title: t.USER_SETTINGS_KEYBINDS_MISCELLANEOUS_SECTION_TITLE,

    shortcuts: [
      { description: t.KEYBIND_DESCRIPTION_MODAL_TOGGLE_HELP, keys: ['mod+shift+h'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_SEARCH, keys: ['mod+f'] },
      { description: t.KEYBIND_DESCRIPTION_MODAL_OPEN_CONTEXT_MENU, keys: ['shift+f10'] },
      { description: t.USER_SETTINGS_KEYBIND_VIBE_WITH_WUMPUS_DESCRIPTION, keys: ['mod+alt+shift+w'] },
    ],
  },
} satisfies Record<string, ShortcutGroup>;
