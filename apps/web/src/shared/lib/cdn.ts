import type { Channel, Guild } from '@discord/core';
import { setCDNEndpoints } from 'discord-mana';
import defaultAppIcon from '@/shared/assets/app-icon.png';
import { client } from './client';

const { cdn, mediaProxy } = client.endpoints;

setCDNEndpoints(cdn, mediaProxy);

interface ImageOptions {
  size: number;

  /** Animated images stay still without it. */
  isAnimated?: boolean;
}

/** An image that Discord hosts. discord-mana has the URLs for people and servers. */
export const getImageURL = (path: string, hash: string, { size, isAnimated = false }: ImageOptions) => {
  const animated = isAnimated && hash.startsWith('a_') ? '&animated=true' : '';

  return `${cdn}/${path}/${hash}.webp?size=${size}${animated}`;
};

/** One of Discord's own illustrations. */
export const getArtworkURL = (hash: string, extension: 'svg' | 'png' = 'svg') => {
  return `${cdn}/assets/content/${hash}.${extension}`;
};

export const getSoundURL = (id: string) => `${cdn}/soundboard-sounds/${id}`;

export const getEmojiURL = ({ id, animated }: { id: string | null; animated: boolean }) => {
  return `${cdn}/emojis/${id}.webp?size=48${animated ? '&animated=true' : ''}`;
};

/** Emoji as they were uploaded, to edit them. */
export const getEmojiFileURL = (id: string, extension: 'png' | 'gif', size: number) => {
  return `${cdn}/emojis/${id}.${extension}?size=${size}`;
};

export const getGroupIconURL = ({ id, icon }: Pick<Channel, 'id' | 'icon'>, size: number) => {
  return icon ? getImageURL(`channel-icons/${id}`, icon, { size }) : null;
};

/** Apps without an icon all look the same. */
export const getAppIconURL = ({ id, icon }: { id: string; icon: string | null }, size: number) => {
  return icon ? getImageURL(`app-icons/${id}`, icon, { size }) : defaultAppIcon;
};

export const getGuildBannerURL = ({ id, banner }: Guild, size: number, isAnimated = false) => {
  return banner ? getImageURL(`banners/${id}`, banner, { size, isAnimated }) : null;
};
