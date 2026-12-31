import type { Channel } from '@discord-react/core';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';

/** Where a channel is, to tell where it can move. */
export const useChannelSiblings = ({ id, parent_id: parentId }: Channel, guildId: string) => {
  const groups = useChannelGroups(guildId);
  const siblings = groups.find(({ category }) => (category?.id ?? null) === (parentId ?? null))?.channels ?? [];

  return {
    categories: groups.flatMap(({ category }) => category ?? []),
    isFirst: siblings[0]?.id === id,
    isLast: siblings.at(-1)?.id === id,
  };
};
