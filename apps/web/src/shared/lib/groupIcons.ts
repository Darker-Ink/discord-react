import type { Channel } from '@discord-react/core';
import { getGroupIconURL } from './cdn';

const defaultIcons = Object.values(
  import.meta.glob<string>('@/shared/assets/group-icons/*.png', { eager: true, import: 'default' }),
);

const DISCORD_EPOCH = 1420070400000n;

/** The picture of a group DM. Without one of its own, the time it was made decides which default it gets. */
export const getGroupPictureURL = (group: Pick<Channel, 'id' | 'icon'>, size: number) => {
  const createdAt = (BigInt(group.id) >> 22n) + DISCORD_EPOCH;

  return getGroupIconURL(group, size) ?? defaultIcons[Number(createdAt % BigInt(defaultIcons.length))];
};
