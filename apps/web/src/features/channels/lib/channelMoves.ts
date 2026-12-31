import { isCategory, isVocal, type Channel, type ChannelGroup } from '@discord-react/core';

export type MovePlace = 'first' | 'last';

/** What changes for one channel. */
export interface ChannelMove {
  id: string;
  position?: number;
  parent_id?: string | null;

  /** Takes over the permissions of the category it's moved to. */
  lock_permissions?: boolean;
}

const insert = <Item>(items: Item[], item: Item, place: MovePlace) => {
  return place === 'first' ? [item, ...items] : [...items, item];
};

/** Voice channels and all others are counted separately, each through the whole server. */
const getPositionChanges = (channels: Channel[]): ChannelMove[] => {
  return channels.flatMap(({ id, position }, index) => (position === index ? [] : [{ id, position: index }]));
};

const moveCategory = (groups: ChannelGroup[], category: Channel, place: MovePlace): ChannelMove[] => {
  const [withoutCategory, ...others] = groups;
  const moved = others.find((group) => group.category?.id === category.id);

  if (!moved) {
    return [];
  }

  const rest = others.filter((group) => group !== moved);
  const ordered = insert(rest, moved, place);
  const channels = [withoutCategory, ...ordered].flatMap((group) => group.channels);

  return [
    ...getPositionChanges(ordered.flatMap((group) => group.category ?? [])),
    ...getPositionChanges(channels.filter((channel) => !isVocal(channel))),
    ...getPositionChanges(channels.filter(isVocal)),
  ];
};

interface MoveTarget {
  /** Null for the channels above the first category. Categories don't have one. */
  parentId: string | null;

  place: MovePlace;
}

/** The changes to send to move a channel or category to the start or end of a list. */
export const createMoves = (groups: ChannelGroup[], channel: Channel, { parentId, place }: MoveTarget) => {
  if (isCategory(channel)) {
    return moveCategory(groups, channel, place);
  }

  const ordered = groups.flatMap(({ category, channels }) => {
    const others = channels.filter((other) => other.id !== channel.id && isVocal(other) === isVocal(channel));

    return (category?.id ?? null) === parentId ? insert(others, channel, place) : others;
  });

  const moves = getPositionChanges(ordered);

  if ((channel.parent_id ?? null) === parentId) {
    return moves;
  }

  const own = moves.find(({ id }) => id === channel.id);

  return own
    ? moves.map((move) => (move === own ? { ...move, parent_id: parentId } : move))
    : [...moves, { id: channel.id, parent_id: parentId }];
};
