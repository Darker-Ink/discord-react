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

/** More people than this are only counted. */
const MAX_NAMES = 3;

interface RowLabelOptions extends Pick<ChannelUnread, 'isUnread' | 'mentionCount'> {
  channel: Channel;

  /** Who is in a voice channel. */
  names?: string[];
}

const getPeopleLabel = (names: string[], limit: number) => {
  const overflow = names.length - MAX_NAMES;

  if (names.length === 0) {
    return [];
  }

  return [
    ...names.slice(0, MAX_NAMES),
    overflow > 0 && intl.formatToPlainString(t.GUILD_SIDEBAR_VOICE_CHANNEL_A11Y_LABEL_MEMBERS_OVERFLOW, { overflow }),
    limit > 0 && intl.formatToPlainString(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_LIMIT, { userCount: names.length, limit }),
  ];
};

/** Voice channels say what's unread after their name, and then who is in them. */
const getVoiceLabel = (channelName: string, { channel, isUnread, mentionCount, names = [] }: RowLabelOptions) => [
  intl.formatToPlainString(t.GUILD_SIDEBAR_VOICE_CHANNEL_A11Y_LABEL, { channelName }),
  mentionCount > 0 && intl.formatToPlainString(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_MENTIONS, { mentionCount }),
  isUnread && intl.string(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_UNREAD),
  ...getPeopleLabel(names, channel.user_limit ?? 0),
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
    nsfw && intl.string(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_AGE_RESTRICTED),
    isPrivateChannel(options.channel) && intl.string(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_LOCKED),
  ]
    .filter(Boolean)
    .join(', ');
};
