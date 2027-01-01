import { isCategory, isThread, Permissions, type Channel } from '@discord/core';
import { t, type PlainMessage } from '@discord/i18n';
import { CircleInformationIcon, PuzzlePieceIcon, TextLockIcon, UserPlusIcon, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import type { ChannelAccess } from '@/features/channel-settings/hooks/useChannelAccess';

interface ChannelPageInfo {
  label: PlainMessage;
  icon: ComponentType<IconProps<'color'>>;
  isShown?: (channel: Channel, access: ChannelAccess) => boolean;
}

/** The pages of a channel's settings, in order. */
export const CHANNEL_PAGES = {
  overview: { label: t.OVERVIEW, icon: CircleInformationIcon },

  permissions: {
    label: t.PERMISSIONS,
    icon: TextLockIcon,
    isShown: (channel, { can }) => can(Permissions.ManageRoles) && !isThread(channel),
  },

  invites: {
    label: t.INVITES,
    icon: UserPlusIcon,
    isShown: (channel, { can }) => can(Permissions.ManageChannels) && !isThread(channel) && !isCategory(channel),
  },

  integrations: {
    label: t.INTEGRATIONS_OVERVIEW,
    icon: PuzzlePieceIcon,
    isShown: (channel, { can }) => can(Permissions.ManageWebhooks) && !isThread(channel) && !isCategory(channel),
  },
} satisfies Record<string, ChannelPageInfo>;

export type ChannelPageKey = keyof typeof CHANNEL_PAGES;

export const CHANNEL_PAGE_KEYS = Object.keys(CHANNEL_PAGES) as ChannelPageKey[];

export const canOpenChannelPage = (key: ChannelPageKey, channel: Channel, access: ChannelAccess) => {
  const { isShown = () => true }: ChannelPageInfo = CHANNEL_PAGES[key];

  return isShown(channel, access);
};
