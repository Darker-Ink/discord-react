import { isOptInEnabled, Permissions, type Guild, type GuildSettings } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BOOSTS_PAGE, openBoosts } from '@/features/boosts';
import {
  BROWSER_PAGE,
  CUSTOMIZE_PAGE,
  hasQuestions,
  isCommunity,
  openChannelBrowser,
  openCustomize,
} from '@/features/channel-browser/lib/pages';
import { openEvents } from '@/features/events';
import { hasMembersPage, MEMBERS_PAGE, MEMBERS_PERMISSIONS, openMembers } from '@/features/members/lib/membersPage';
import { openServerGuide, SERVER_GUIDE_PAGE } from '@/features/server-guide/lib/guidePage';
import {
  BoostGemIcon,
  CalendarIcon,
  ChannelListMagnifyingGlassIcon,
  GroupIcon,
  SignPostIcon,
  type MenuIconComponent,
} from 'discord-mana';

/** A row above the channels that opens something of the server. */
export interface Shortcut {
  id: string;
  label: string;
  Icon: MenuIconComponent;

  /** Without it, what it opens doesn't exist yet. */
  onClick?: () => void;

  /** What takes the place of the channel in the address while it's open. */
  pages?: string[];

  /** Something in it needs to be looked at. */
  hasWarning?: boolean;

  /** How many things wait in it. */
  count?: number;
}

interface ShortcutsOptions {
  guild: Guild;
  settings: GuildSettings | undefined;
  hasGuide: boolean;
  eventCount: number;

  /** How many people wait to get in. */
  applicantCount: number;

  /** The server is about to lose something that it got for boosts. */
  isLosingPerks: boolean;

  /** What the user can do in the whole server. */
  can: (permission: bigint) => boolean;
}

export const getShortcuts = ({
  guild,
  settings,
  hasGuide,
  eventCount,
  applicantCount,
  isLosingPerks,
  can,
}: ShortcutsOptions): Shortcut[] => {
  const isAsking = hasQuestions(guild);
  const shortcuts: Shortcut[] = [];

  if (hasGuide) {
    shortcuts.push({
      id: 'guide',
      label: intl.string(t.SERVER_GUIDE),
      Icon: SignPostIcon,
      pages: [SERVER_GUIDE_PAGE],
      onClick: () => openServerGuide(guild.id),
    });
  }

  if (eventCount > 0 || can(Permissions.CreateEvents)) {
    const label =
      eventCount > 0
        ? intl.formatToPlainString(t.GUILD_EVENTS_PLURAL, { number: eventCount })
        : intl.string(t.GUILD_EVENTS);

    shortcuts.push({ id: 'events', label, Icon: CalendarIcon, onClick: () => openEvents(guild.id) });
  }

  if (isCommunity(guild) && (isAsking || isOptInEnabled(settings))) {
    const label = intl.string(isAsking ? t.CHANNELS_AND_ROLES : t.CHANNEL_BROWSER_TITLE);

    shortcuts.push({
      id: 'channels',
      label,
      Icon: ChannelListMagnifyingGlassIcon,
      pages: [BROWSER_PAGE, CUSTOMIZE_PAGE],
      onClick: () => (isAsking ? openCustomize(guild.id) : openChannelBrowser(guild.id)),
    });
  }

  if (hasMembersPage(guild) && MEMBERS_PERMISSIONS.some(can)) {
    shortcuts.push({
      id: 'members',
      label: intl.string(t.MEMBER_SAFETY_CHANNEL_TITLE),
      Icon: GroupIcon,
      pages: [MEMBERS_PAGE],
      count: applicantCount,
      onClick: () => openMembers(guild.id),
    });
  }

  // Everyone else boosts from the server's menu.
  if (can(Permissions.Administrator)) {
    shortcuts.push({
      id: 'boosts',
      label: intl.string(t.SKILL_TREES_CHANNEL_SIDBAR_HEADER),
      Icon: BoostGemIcon,
      pages: [BOOSTS_PAGE],
      hasWarning: isLosingPerks,
      onClick: () => openBoosts(guild.id),
    });
  }

  return shortcuts;
};
