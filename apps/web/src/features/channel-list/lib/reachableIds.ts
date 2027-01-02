import { isVocal, type Channel } from '@discord/core';
import type { ListItem } from './listItems';

/** Voice channels are only in the way while going through the list, unless the user is in one. */
export const getReachableIds = (items: ListItem[], selectedId: string | null, connectedId: string | null) => {
  const isReachable = (channel: Channel) => {
    return !isVocal(channel) || channel.id === selectedId || channel.id === connectedId;
  };

  return items.flatMap((item) => {
    return item.type === 'thread' || (item.type === 'channel' && isReachable(item.channel)) ? [item.id] : [];
  });
};
