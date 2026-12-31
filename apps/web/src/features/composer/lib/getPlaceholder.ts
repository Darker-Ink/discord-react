import { ChannelType, isThread, type Channel } from '@discord-react/core';

const SYMBOLS: Partial<Record<ChannelType, string>> = {
  [ChannelType.DM]: '@',
  [ChannelType.GuildText]: '#',
  [ChannelType.GuildAnnouncement]: '#',
};

export const getPlaceholder = (channel: Channel, name: string) => {
  return isThread(channel) ? `Message "${name}"` : `Message ${SYMBOLS[channel.type] ?? ''}${name}`;
};
