import { isVocal, type Channel, type ChannelGroup } from '@discord/core';

/** Where a channel is, to tell where it can move. */
export const useChannelSiblings = (channel: Channel, groups: ChannelGroup[]) => {
  const { id, parent_id: parentId } = channel;
  const group = groups.find(({ category }) => (category?.id ?? null) === (parentId ?? null));

  // Voice channels are always under the others.
  const siblings = group?.channels.filter((other) => isVocal(other) === isVocal(channel)) ?? [];

  return {
    categories: groups.flatMap(({ category }) => category ?? []),
    hasSiblings: siblings.length > 1,
    isFirst: siblings[0]?.id === id,
    isLast: siblings.at(-1)?.id === id,
  };
};
