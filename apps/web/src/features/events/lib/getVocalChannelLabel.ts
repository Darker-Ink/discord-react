import { ChannelType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { isPrivateChannel, type ChannelSummary } from '@/shared/lib/channels';

/** What the icon of a voice or stage channel means. */
export const getVocalChannelLabel = (channel: ChannelSummary) => {
  const isPrivate = isPrivateChannel(channel);

  if (channel.type === ChannelType.GuildStageVoice) {
    return intl.string(isPrivate ? t.CHANNEL_TOOLTIP_STAGE_LIMITED : t.CHANNEL_TOOLTIP_STAGE);
  }

  return intl.string(isPrivate ? t.CHANNEL_TOOLTIP_VOICE_LIMITED : t.CHANNEL_TOOLTIP_VOICE);
};
