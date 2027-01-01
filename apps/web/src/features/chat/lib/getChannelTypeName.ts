import { ChannelType } from '@discord-react/core';
import { intl, t, type PlainMessage } from '@discord-react/intl';

const NAMES: Partial<Record<ChannelType, PlainMessage>> = {
  [ChannelType.GuildAnnouncement]: t.NEWS_CHANNEL,
  [ChannelType.GuildForum]: t.FORUM_CHANNEL,
  [ChannelType.GuildMedia]: t.MEDIA_CHANNEL,
  [ChannelType.GuildVoice]: t.VOICE_CHANNEL,
  [ChannelType.GuildStageVoice]: t.STAGE_CHANNEL,
  [ChannelType.PublicThread]: t.THREAD,
  [ChannelType.PrivateThread]: t.THREAD,
  [ChannelType.AnnouncementThread]: t.THREAD,
};

export const getChannelTypeName = (type: ChannelType) => intl.string(NAMES[type] ?? t.TEXT_CHANNEL);
