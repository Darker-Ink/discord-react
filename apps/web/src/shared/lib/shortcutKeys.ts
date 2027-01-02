import { isMac } from 'discord-mana';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * The keys of everything that works everywhere, also while the user types. The list of shortcuts shows the first ones.
 * They're joined with a plus. `mod` is Command on a Mac and Ctrl everywhere else.
 */
export const SHORTCUT_KEYS = {
  previousServer: ['mod+alt+up', 'mod+shift+[', 'ctrl+shift+tab'],
  nextServer: ['mod+alt+down', 'mod+shift+]', 'ctrl+tab'],
  jumpToServer: DIGITS.map((digit) => `mod+${digit}`),
  previousPlace: ['mod+alt+right'],
  createServer: ['mod+shift+n'],
  readServer: ['shift+esc'],
  toggleCategories: ['mod+shift+a'],

  previousChannel: ['alt+up'],
  nextChannel: ['alt+down'],
  previousUnread: ['alt+shift+up'],
  nextUnread: ['alt+shift+down'],
  previousMention: ['mod+shift+alt+up'],
  nextMention: ['mod+shift+alt+down'],
  goBack: [isMac() ? 'mod+[' : 'alt+left'],
  goForward: [isMac() ? 'mod+]' : 'alt+right'],
  openQuickSwitcher: ['mod+k', 'mod+t'],

  readChannel: ['esc', 'shift+pagedown'],
  scrollUp: ['pageup'],
  scrollDown: ['pagedown'],
  jumpToFirstUnread: ['shift+pageup'],
  replyUp: ['mod+up'],
  replyDown: ['mod+down'],
  editUp: ['mod+shift+up'],
  editDown: ['mod+shift+down'],
  togglePins: ['mod+p'],
  toggleMembers: ['mod+u'],
  toggleEmojis: ['mod+e'],
  toggleGifs: ['mod+g'],
  toggleStickers: ['mod+s'],
  createThread: ['mod+shift+alt+n'],
  uploadFile: ['mod+shift+u'],
  copyChannelLink: ['mod+shift+l'],
  recordVoiceMessage: [isMac() ? 'ctrl+shift+d' : 'alt+r'],

  createMessage: ['mod+shift+t'],
  toggleInbox: ['mod+i'],
  readTopUnread: ['mod+shift+e'],
  search: ['mod+f', 'mod+shift+f'],

  toggleMute: ['mod+shift+m'],
  toggleDeafen: ['mod+shift+d'],
  toggleSoundboard: ['mod+shift+b'],
  acceptCall: ['mod+enter'],
  startCall: ["ctrl+'", "ctrl+shift+'"],
  showCall: ['mod+shift+alt+v'],
  returnToVoice: ['mod+alt+left'],

  toggleShortcuts: ['mod+/', 'mod+shift+/'],
  openHelp: ['mod+shift+h', 'f1'],
  openContextMenu: ['shift+f10'],
} satisfies Record<string, string[]>;

export type ShortcutId = keyof typeof SHORTCUT_KEYS;
