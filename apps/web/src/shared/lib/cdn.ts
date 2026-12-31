import type { Channel, Guild } from '@discord-react/core';
import { setCDNEndpoints } from 'discord-mana';
import { client } from './client';

const { cdn, mediaProxy } = client.endpoints;

setCDNEndpoints(cdn, mediaProxy);

/** discord-mana has the URLs for people and servers. */
export const getGroupIconURL = ({ id, icon }: Pick<Channel, 'id' | 'icon'>, size: number) => {
  return icon ? `${cdn}/channel-icons/${id}/${icon}.webp?size=${size}` : null;
};

/** Animated banners stay still unless `isAnimated` is set. */
export const getGuildBannerURL = ({ id, banner }: Guild, size: number, isAnimated = false) => {
  if (!banner) {
    return null;
  }

  const animated = isAnimated && banner.startsWith('a_') ? '&animated=true' : '';

  return `${cdn}/banners/${id}/${banner}.webp?size=${size}${animated}`;
};
