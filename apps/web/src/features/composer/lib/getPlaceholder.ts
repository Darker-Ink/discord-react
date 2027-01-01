import { ChannelType, isThread, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';

const SYMBOLS: Partial<Record<ChannelType, string>> = {
  [ChannelType.DM]: '@',
  [ChannelType.GuildText]: '#',
  [ChannelType.GuildAnnouncement]: '#',
};

export const getPlaceholder = (channel: Channel, name: string, isPost: boolean) => {
  const target = isThread(channel) ? `"${name}"` : `${SYMBOLS[channel.type] ?? ''}${name}`;

  if (isPost) {
    return intl.formatToPlainString(t.FORUM_POST_TEXTAREA_PLACEHOLDER, { channel: target });
  }

  const text = channel.type === ChannelType.DM ? t.DM_TEXTAREA_PLACEHOLDER : t.TEXTAREA_PLACEHOLDER;

  return intl.formatToPlainString(text, { channel: target });
};
