import { ChannelType, isThread, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';

const SYMBOLS: Partial<Record<ChannelType, string>> = {
  [ChannelType.DM]: '@',
  [ChannelType.GuildText]: '#',
  [ChannelType.GuildAnnouncement]: '#',
};

export const getPlaceholder = (channel: Channel, name: string) => {
  const target = isThread(channel) ? `"${name}"` : `${SYMBOLS[channel.type] ?? ''}${name}`;
  const text = channel.type === ChannelType.DM ? t.DM_TEXTAREA_PLACEHOLDER : t.TEXTAREA_PLACEHOLDER;

  return intl.formatToPlainString(text, { channel: target });
};
