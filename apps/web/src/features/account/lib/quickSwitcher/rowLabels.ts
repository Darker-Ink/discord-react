import { getText, intl, t, type PlainMessage, type TextSource } from '@discord-react/intl';
import { ChannelType } from 'discord-api-types/v10';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import type { LinkEntry, QuickSwitcherResult } from './types';

/** Three of these have no text in the translations that we have. */
const LINK_LABELS: Record<LinkEntry['kind'], TextSource> = {
  invite: t.QUICKSWITCHER_LINK_INVITE,
  message: 'Go to message',
  noAccess: "You don't have access to this link",
  other: 'Go to link',
};

export const getLinkLabel = ({ kind }: LinkEntry) => getText(LINK_LABELS[kind]);

const CHANNEL_TYPES: Partial<Record<ChannelType, PlainMessage>> = {
  [ChannelType.GuildAnnouncement]: t.FORM_LABEL_NEWS_CHANNEL,
  [ChannelType.GuildForum]: t.FORUM_CHANNEL,
  [ChannelType.GuildMedia]: t.MEDIA_CHANNEL,
  [ChannelType.GuildVoice]: t.VOICE_CHANNEL,
  [ChannelType.GuildStageVoice]: t.STAGE_CHANNEL,
  [ChannelType.PublicThread]: t.THREAD,
  [ChannelType.AnnouncementThread]: t.THREAD,
  [ChannelType.PrivateThread]: t.PRIVATE_THREAD,
};

export const getChannelTypeLabel = (type: ChannelType) => intl.string(CHANNEL_TYPES[type] ?? t.TEXT_CHANNEL);

/** What a screen reader says for a row. */
export const getRowLabel = (result: QuickSwitcherResult) => {
  switch (result.type) {
    case 'user':
      return intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_USER_UNREAD_LABEL, {
        name: getDisplayName(result.user),
        id: getUserTag(result.user),
        mentions: result.mentions ?? 0,
      });

    case 'group':
      return intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_GROUP_DM_UNREAD_LABEL, {
        name: result.group.name,
        mentions: result.mentions ?? 0,
      });

    case 'guild':
      return intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_GUILD_LABEL, { name: result.guild.name });

    case 'page':
      return result.page.name;

    case 'link':
      return getLinkLabel(result);

    default:
      return intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_CHANNEL_LABEL, {
        name: result.channel.name ?? '',
        type: getChannelTypeLabel(result.channel.type),
        guild: result.guildName,
      });
  }
};
