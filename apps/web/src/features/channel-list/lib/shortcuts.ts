import {
  ChannelFlags,
  GuildFeature,
  isOptInEnabled,
  Permissions,
  type Channel,
  type Guild,
  type GuildSettings,
} from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { openEvents } from '@/features/events';
import {
  CalendarIcon,
  ChannelListMagnifyingGlassIcon,
  GroupIcon,
  SignPostIcon,
  type MenuIconComponent,
} from 'discord-mana';

/** These are missing from the enum. */
const SERVER_GUIDE = 'GUILD_SERVER_GUIDE' as GuildFeature;
const ONBOARDING_PROMPTS = 'GUILD_ONBOARDING_HAS_PROMPTS' as GuildFeature;

/** A row above the channels that opens something of the server. */
export interface Shortcut {
  id: string;
  label: string;
  Icon: MenuIconComponent;

  /** Without it, what it opens doesn't exist yet. */
  onClick?: () => void;
}

/** Any of these lets someone look through the members. */
const MODERATION = [
  Permissions.Administrator,
  Permissions.ManageGuild,
  Permissions.ManageRoles,
  Permissions.ManageNicknames,
  Permissions.BanMembers,
  Permissions.KickMembers,
  Permissions.ModerateMembers,
];

interface ShortcutsOptions {
  guild: Guild;
  settings: GuildSettings | undefined;
  channels: Channel[];
  eventCount: number;

  /** What the user can do in the whole server. */
  can: (permission: bigint) => boolean;
}

const hasResources = (guild: Guild, channels: Channel[]) => {
  return (
    guild.features.includes(SERVER_GUIDE) &&
    channels.some(({ flags = 0 }) => flags & ChannelFlags.IsGuildResourceChannel)
  );
};

export const getShortcuts = ({ guild, settings, channels, eventCount, can }: ShortcutsOptions): Shortcut[] => {
  const isCommunity = guild.features.includes(GuildFeature.Community);
  const hasOnboarding = guild.features.includes(ONBOARDING_PROMPTS);
  const shortcuts: Shortcut[] = [];

  if (isCommunity && hasResources(guild, channels)) {
    shortcuts.push({ id: 'guide', label: intl.string(t.SERVER_GUIDE), Icon: SignPostIcon });
  }

  if (eventCount > 0 || can(Permissions.CreateEvents)) {
    const label =
      eventCount > 0
        ? intl.formatToPlainString(t.GUILD_EVENTS_PLURAL, { number: eventCount })
        : intl.string(t.GUILD_EVENTS);

    shortcuts.push({ id: 'events', label, Icon: CalendarIcon, onClick: () => openEvents(guild.id) });
  }

  if (isCommunity && (hasOnboarding || isOptInEnabled(settings))) {
    const label = intl.string(hasOnboarding ? t.CHANNELS_AND_ROLES : t.CHANNEL_BROWSER_TITLE);

    shortcuts.push({ id: 'channels', label, Icon: ChannelListMagnifyingGlassIcon });
  }

  if (isCommunity && MODERATION.some(can)) {
    shortcuts.push({ id: 'members', label: intl.string(t.MEMBER_SAFETY_CHANNEL_TITLE), Icon: GroupIcon });
  }

  return shortcuts;
};
