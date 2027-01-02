import type { SavedAccount } from '@discord/core';
import type { SavedCustomTheme } from '@discord/settings';
import { AppsIcon, SettingsIcon } from 'discord-mana';
import { sampleChannels, sampleGuild, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { openTwoWayLink } from '@/features/two-way-link';
import { sampleDestinations } from '@/features/message-modals/sampleMessages';
import type { Changelog } from './lib/changelog';
import { readLink } from './lib/quickSwitcher/readLink';
import { searchQuickSwitcher } from './lib/quickSwitcher/searchQuickSwitcher';
import type { QuickSwitcherData } from './lib/quickSwitcher/types';
import * as toolModals from './lib/toolModals';

const noop = () => {};

const guildName = sampleGuild.name;

const quickSwitcherData: QuickSwitcherData = {
  users: [
    {
      user: sampleUsers.nelly,
      status: 'online',
      isFriend: true,
      directMessageId: '700',
      guildNicks: { [sampleGuild.id]: null },
    },
    { user: sampleUsers.phibi, status: 'idle', isFriend: true, directMessageId: '701', mentions: 3 },
    { user: sampleUsers.cap, status: 'dnd', directMessageId: '703', guildNicks: { [sampleGuild.id]: null } },
    { user: sampleUsers.graggle, status: 'offline', isFriend: true },
    { user: sampleUsers.locke, guildNicks: { [sampleGuild.id]: null } },
  ],
  groups: [{ group: { id: '702', name: 'Movie night' }, recipients: [sampleUsers.phibi, sampleUsers.cap] }],
  channels: [
    { channel: sampleChannels.general, categoryName: 'Text Channels', guildName },
    { channel: sampleChannels.artwork, categoryName: 'Text Channels', guildName, isUnread: true, mentions: 2 },
    { channel: sampleChannels.announcements, categoryName: 'Text Channels', guildName, isUnread: true },
    { channel: sampleChannels.help, categoryName: 'Text Channels', guildName },
    {
      channel: sampleChannels.voice,
      categoryName: 'Text Channels',
      guildName,
      voiceUsers: [sampleUsers.cap, sampleUsers.graggle],
    },
    { channel: sampleChannels.stage, categoryName: 'Text Channels', guildName },
  ],
  guilds: [{ guild: sampleGuild, isUnread: true }],
  pages: [
    { page: { id: 'apps', name: 'Apps', aliases: ['App Directory'] }, Icon: AppsIcon },
    { page: { id: 'settings', name: 'Settings' }, Icon: SettingsIcon },
  ],
  currentGuild: sampleGuild,
  readLink,
  currentChannelId: sampleChannels.general.id,
  mentionIds: [sampleUsers.phibi.id, sampleChannels.artwork.id],
  recentIds: [sampleUsers.nelly.id, sampleChannels.artwork.id, '702'],
};

const openQuickSwitcher = (initialQuery?: string) =>
  toolModals.quickSwitcher.open({
    initialQuery,
    search: (query) => searchQuickSwitcher(query, quickSwitcherData),
    onSelect: noop,
  });

const changelog: Changelog = {
  date: '2026-12-31',
  body: `A small update before the new year.

New things {added}
======

* **Quick switcher.** Press \`Ctrl K\` and start typing.
* **Custom themes.** Pick your own colors, or start from a preset.

Better things {improved}
======

* The cropper can rotate pictures now.

Fixed things {fixed}
======

* Codes can be pasted with spaces in them.

Coming soon {progress}
======

* Plugins.`,
};

const theme: SavedCustomTheme = {
  colors: ['#5b8def', '#e667af'],
  gradientColorStops: [],
  gradientAngle: 45,
  baseMix: 60,
  theme: 'darker',
};

const accounts = [sampleUsers.me, sampleUsers.nelly, sampleUsers.phibi, sampleUsers.cap, sampleUsers.locke].map(
  (user, index) => ({ ...user, key: user.id, isLoggedIn: index !== 2 }) as SavedAccount,
);

const openAccountSwitcher = (count: number) =>
  toolModals.accountSwitcher.open({
    accounts: accounts.slice(0, count),
    currentKey: sampleUsers.me.id,
    onSwitch: noop,
    onLogIn: noop,
    onLogOut: async () => {},
  });

export const toolSamples: ModalSamples['modals'] = {
  'Quick switcher': () => openQuickSwitcher(),
  'Quick switcher, people': () => openQuickSwitcher('@'),
  'Quick switcher, channels': () => openQuickSwitcher('#a'),
  'Quick switcher, search': () => openQuickSwitcher('ne'),
  'Quick switcher, nothing': () => openQuickSwitcher('zzzz'),

  'Keyboard shortcuts': () => toolModals.keyboardShortcuts.open(),
  'Keyboard navigation': () => toolModals.keyboardNavigation.open(),
  'Download apps': () => toolModals.downloadApps.open(),
  "What's new": () => toolModals.whatsNew.open({ changelog }),
  'Share custom theme': () => toolModals.shareTheme.open({ theme, destinations: sampleDestinations }),

  'Connect Mastodon': () => toolModals.connectHandle.open({ platform: 'mastodon' }),
  'Connect Bluesky': () => toolModals.connectHandle.open({ platform: 'bluesky' }),
  'Connect Xbox': () => openTwoWayLink('xbox'),
  'Connect PlayStation': () => openTwoWayLink('playstation'),
  'Connect Crunchyroll': () => openTwoWayLink('crunchyroll'),
  'Connect domain': () => toolModals.connectDomain.open(),
  'Connect domain, proof': () => toolModals.connectDomain.open({ initialStep: 'proof' }),

  'Account switcher': () => openAccountSwitcher(3),
  'Account switcher, full': () => openAccountSwitcher(5),
};
