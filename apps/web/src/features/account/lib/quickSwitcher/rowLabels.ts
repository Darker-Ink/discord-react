import { intl, t, type PlainMessage } from '@discord-react/intl';
import { ChannelType } from 'discord-api-types/v10';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import type { LinkEntry, QuickSwitcherResult } from './types';

const LINK_LABELS: Record<LinkEntry['kind'], PlainMessage> = {
  invite: t.QUICKSWITCHER_LINK_INVITE,
  message: t.QUICKSWITCHER_LINK_MESSAGE,
  noAccess: t.QUICKSWITCHER_LINK_NO_ACCESS,
  other: t.QUICKSWITCHER_LINK_UNKNOWN,
};

export const getLinkLabel = ({ kind }: LinkEntry) => intl.string(LINK_LABELS[kind]);

type UserResult = Extract<QuickSwitcherResult, { type: 'user' }>;

/** The name that was found, or the one they're always shown with when that's their username. */
export const getUserName = ({ user, matchedName }: UserResult) => matchedName ?? getDisplayName(user);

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

/** What a screen reader says for a row. Parts of the app and links only have their text. */
export const getRowLabel = (result: QuickSwitcherResult) => {
  if (result.type === 'page' || result.type === 'link') {
    return undefined;
  }

  switch (result.type) {
    case 'user': {
      const values = { name: getUserName(result), id: getUserTag(result.user) };

      return result.mentions
        ? intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_USER_UNREAD_LABEL, { ...values, mentions: result.mentions })
        : intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_USER_LABEL, values);
    }

    case 'group': {
      const { group, mentions } = result;

      return mentions
        ? intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_GROUP_DM_UNREAD_LABEL, { name: group.name, mentions })
        : intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_GROUP_DM_LABEL, { name: group.name });
    }

    case 'guild':
      return intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_GUILD_LABEL, { name: result.guild.name });

    default:
      return intl.formatToPlainString(t.QUICK_SWITCHER_RESULTS_CHANNEL_LABEL, {
        name: result.channel.name ?? '',
        type: getChannelTypeLabel(result.channel.type),
        guild: result.guildName,
      });
  }
};
