import { ChannelType, type Channel, type ChannelUnread } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { isPrivateChannel } from '@/shared/lib/channels';

const TEXT_LABELS = {
  normal: t.GUILD_SIDEBAR_DEFAULT_CHANNEL_A11Y_LABEL,
  unread: t.GUILD_SIDEBAR_DEFAULT_CHANNEL_A11Y_LABEL_WITH_UNREADS,
  mentions: t.GUILD_SIDEBAR_DEFAULT_CHANNEL_A11Y_LABEL_WITH_MENTIONS,
};

const THREAD_LABELS = {
  normal: t.GUILD_SIDEBAR_THREAD_A11Y_LABEL,
  unread: t.GUILD_SIDEBAR_THREAD_A11Y_LABEL_WITH_UNREADS,
  mentions: t.GUILD_SIDEBAR_THREAD_A11Y_LABEL_WITH_MENTIONS,
};

const LABELS: Partial<Record<ChannelType, typeof TEXT_LABELS>> = {
  [ChannelType.GuildAnnouncement]: {
    normal: t.GUILD_SIDEBAR_ANNOUNCEMENT_CHANNEL_A11Y_LABEL,
    unread: t.GUILD_SIDEBAR_ANNOUNCEMENT_CHANNEL_A11Y_LABEL_WITH_UNREADS,
    mentions: t.GUILD_SIDEBAR_ANNOUNCEMENT_CHANNEL_A11Y_LABEL_WITH_MENTIONS,
  },

  [ChannelType.GuildForum]: {
    normal: t.GUILD_SIDEBAR_FORUM_CHANNEL_A11Y_LABEL,
    unread: t.GUILD_SIDEBAR_FORUM_CHANNEL_A11Y_LABEL_WITH_UNREADS,
    mentions: t.GUILD_SIDEBAR_FORUM_CHANNEL_A11Y_LABEL_WITH_MENTIONS,
  },

  [ChannelType.GuildMedia]: {
    normal: t.GUILD_SIDEBAR_MEDIA_CHANNEL_A11Y_LABEL,
    unread: t.GUILD_SIDEBAR_MEDIA_CHANNEL_A11Y_LABEL_WITH_UNREADS,
    mentions: t.GUILD_SIDEBAR_MEDIA_CHANNEL_A11Y_LABEL_WITH_MENTIONS,
  },

  [ChannelType.PublicThread]: THREAD_LABELS,
  [ChannelType.PrivateThread]: THREAD_LABELS,
  [ChannelType.AnnouncementThread]: THREAD_LABELS,
};

interface RowLabelOptions extends Pick<ChannelUnread, 'isUnread' | 'mentionCount'> {
  channel: Channel;
}

/** Voice channels say what's unread after their name. */
const getVoiceLabel = (channelName: string, { isUnread, mentionCount }: RowLabelOptions) => [
  intl.formatToPlainString(t.GUILD_SIDEBAR_VOICE_CHANNEL_A11Y_LABEL, { channelName }),
  mentionCount > 0 && intl.formatToPlainString(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_MENTIONS, { mentionCount }),
  isUnread && intl.string(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_UNREAD),
];

const getLabel = (channelName: string, options: RowLabelOptions) => {
  const { channel, isUnread, mentionCount } = options;

  if (channel.type === ChannelType.GuildVoice) {
    return getVoiceLabel(channelName, options);
  }

  if (channel.type === ChannelType.GuildStageVoice) {
    return [intl.formatToPlainString(t.GUILD_SIDEBAR_STAGE_CHANNEL_A11Y_LABEL, { channelName })];
  }

  const labels = LABELS[channel.type] ?? TEXT_LABELS;

  if (mentionCount > 0) {
    return [intl.formatToPlainString(labels.mentions, { channelName, mentionCount })];
  }

  return [intl.formatToPlainString(isUnread ? labels.unread : labels.normal, { channelName })];
};

/** What screen readers say for a row, like "3 mentions, general (text channel)". */
export const getRowLabel = (options: RowLabelOptions) => {
  const { name, nsfw } = options.channel;

  return [
    ...getLabel(name ?? '', options),
    isPrivateChannel(options.channel) && intl.string(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_LOCKED),
    nsfw && intl.string(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_AGE_RESTRICTED),
  ]
    .filter(Boolean)
    .join(', ');
};
