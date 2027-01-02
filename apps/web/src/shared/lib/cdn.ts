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

  /** Discord cuts images to a square without it. */
  keepsAspectRatio?: boolean;
}

/** An image that Discord hosts. discord-mana has the URLs for people and servers. */
export const getImageURL = (path: string, hash: string, options: ImageOptions) => {
  const { size, isAnimated = false, keepsAspectRatio = false } = options;
  const animated = isAnimated && hash.startsWith('a_') ? '&animated=true' : '';
  const ratio = keepsAspectRatio ? '&keep_aspect_ratio=true' : '';

  return `${cdn}/${path}/${hash}.webp?size=${size}${animated}${ratio}`;
};

/** What the store shows for something of an app. */
export const getStoreImageURL = (applicationId: string, id: string, size: number) => {
  return `${cdn}/app-assets/${applicationId}/store/${id}.png?size=${size}`;
};

export const getSoundURL = (id: string) => `${cdn}/soundboard-sounds/${id}`;

export const getEmojiURL = ({ id, animated }: { id: string | null; animated: boolean }) => {
  return `${cdn}/emojis/${id}.webp?size=48${animated ? '&animated=true' : ''}`;
};

/** What plays a sticker that isn't a picture. */
export const getStickerAnimationURL = (id: string) => `${cdn}/stickers/${id}.json`;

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

/** Apps have the banner of their bot. */
export const getAppBannerURL = (
  { id, banner }: { id: string; banner?: string | null },
  size: number,
  isAnimated = false,
) => {
  return banner ? getImageURL(`banners/${id}`, banner, { size, isAnimated }) : null;
};

export const getGuildBannerURL = ({ id, banner }: Guild, size: number, isAnimated = false) => {
  return banner ? getImageURL(`banners/${id}`, banner, { size, isAnimated }) : null;
};

/** What's behind the name of a server in its guide. */
export const getGuideHeaderURL = ({ id, home_header: header }: Guild) => {
  return header ? `${cdn}/home-headers/${id}/${header}.png?size=1280` : null;
};

/** The picture of something in the server guide. Unlike others, these don't come as WebP. */
export const getGuideIconURL = (kind: 'resource-channels' | 'new-member-actions', channelId: string, icon: string) => {
  return `${cdn}/${kind}/${channelId}/${icon}.${icon.startsWith('a_') ? 'gif' : 'png'}?size=128`;
};

/** The picture next to an invite, for servers with enough boosts. */
export const getGuildSplashURL = ({ id, splash }: Pick<Guild, 'id' | 'splash'>, size: number) => {
  return splash ? `${cdn}/splashes/${id}/${splash}.jpg?size=${size}` : null;
};
