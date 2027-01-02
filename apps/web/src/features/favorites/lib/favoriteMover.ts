import type { ChannelGroup, Channel } from '@discord/core';
import type { ChannelMover } from '@/features/channel-list/hooks/useChannelDrag';
import { createMoves, type MovePlace } from '@/features/channels/lib/channelMoves';
import { client } from '@/shared/lib/client';

/** Moves a favorite or category to another place on the page. */
export const moveFavorite = (
  groups: ChannelGroup[],
  channel: Channel,
  place: MovePlace,
  parentId = channel.parent_id ?? null,
) => {
  const moves = createMoves(groups, channel, { parentId, place });

  if (moves.length > 0) {
    client.settings.moveFavoriteChannels(
      moves.map(({ id, position, parent_id: newParentId }) => ({
        id,
        position: position ?? undefined,
        parentId: newParentId,
      })),
    );
  }
};

/** Nobody else sees the page, so everything can be moved. */
export const createFavoriteMover = (groups: ChannelGroup[]): ChannelMover => ({
  canPickUp: () => true,
  canTakeDrop: () => true,
  canMoveIn: () => true,
  move: (channel, place, parentId) => moveFavorite(groups, channel, place, parentId),
});
