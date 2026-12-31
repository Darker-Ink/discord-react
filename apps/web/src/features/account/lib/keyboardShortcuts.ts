export interface KeyboardShortcut {
  description: string;

  /** Keys joined with a plus. `mod` is Command on a Mac and Ctrl everywhere else. */
  keys: string[];
}

export interface ShortcutGroup {
  title: string;
  description?: string;
  shortcuts: KeyboardShortcut[];
}

const isMac = navigator.userAgent.includes('Mac OS');

const historyKeys = isMac ? ['mod+[', 'mod+]'] : ['alt+left', 'alt+right'];

export const shortcutGroups: ShortcutGroup[] = [
  {
    title: 'Messages',
    description: 'These shortcuts work when focused on a message.',
    shortcuts: [
      { description: 'Edit Message', keys: ['e'] },
      { description: 'Delete Message', keys: ['backspace'] },
      { description: 'Pin Message', keys: ['p'] },
      { description: 'Add Reaction', keys: ['plus'] },
      { description: 'Reply', keys: ['r'] },
      { description: 'Forward Message', keys: ['f'] },
      { description: 'Speak Message', keys: ['s'] },
      { description: 'Copy Text', keys: ['mod+c'] },
      { description: 'Mark Unread', keys: ['alt+enter'] },
      { description: 'Focus text area', keys: ['escape'] },
    ],
  },
  {
    title: 'Navigation',
    shortcuts: [
      { description: 'Navigate between servers', keys: ['mod+alt+up', 'mod+alt+down'] },
      { description: 'Navigate between channels', keys: ['alt+up', 'alt+down'] },
      { description: 'Navigate forward and backward in page history', keys: historyKeys },
      { description: 'Navigate between unread channels', keys: ['alt+shift+up', 'alt+shift+down'] },
      {
        description: 'Navigate between unread channels with mentions',
        keys: ['mod+shift+alt+up', 'mod+shift+alt+down'],
      },
      { description: 'Navigate to current call', keys: ['mod+shift+alt+v'] },
      { description: 'Toggle between last server and DMs', keys: ['mod+alt+right'] },
      { description: 'Toggle QuickSwitcher', keys: ['mod+k'] },
      { description: 'Create or join a server', keys: ['mod+shift+n'] },
    ],
  },
  {
    title: 'Voice and Video',
    shortcuts: [
      { description: 'Toggle mute', keys: ['mod+shift+m'] },
      { description: 'Toggle deafen', keys: ['mod+shift+d'] },
      { description: 'Answer incoming call', keys: ['mod+return'] },
      { description: 'Decline incoming call', keys: ['esc'] },
      { description: 'Start call in private message or group', keys: ["ctrl+'"] },
      { description: 'Toggle soundboard', keys: ['mod+shift+b'] },
    ],
  },
  {
    title: 'Chat',
    shortcuts: [
      { description: 'Mark server read', keys: ['shift+esc'] },
      { description: 'Mark channel as read', keys: ['esc'] },
      { description: 'Create a private group', keys: ['mod+shift+t'] },
      { description: 'Create a thread', keys: ['mod+shift+alt+n'] },
      { description: 'Toggle pins popout', keys: ['mod+p'] },
      { description: 'Toggle inbox popout', keys: ['mod+i'] },
      { description: 'Mark top inbox channel read', keys: ['mod+shift+e'] },
      { description: 'Toggle channel member list or voice text chat', keys: ['mod+u'] },
      { description: 'Toggle emoji picker', keys: ['mod+e'] },
      { description: 'Toggle GIF picker', keys: ['mod+g'] },
      { description: 'Toggle sticker picker', keys: ['mod+s'] },
      { description: 'Scroll chat up or down', keys: ['pageup', 'pagedown'] },
      { description: 'Jump to oldest unread message', keys: ['shift+pageup'] },
      { description: 'Focus text area', keys: ['any-character'] },
      { description: 'Upload a file', keys: ['mod+shift+u'] },
      { description: 'Copy channel link', keys: ['mod+shift+l'] },
    ],
  },
  {
    title: 'Miscellaneous',
    shortcuts: [
      { description: 'Get help', keys: ['mod+shift+h'] },
      { description: 'Search', keys: ['mod+f'] },
      { description: 'Open context menu', keys: ['shift+f10'] },
    ],
  },
];
