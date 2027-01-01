import type { Channel } from '@discord-react/core';
import { compareSnowflakes } from '@discord-react/core';
import { client } from './client';

/** The newest message, or the channel's own id when there's none. */
export const getLatestMessageId = ({ id }: Pick<Channel, 'id'>) => {
  return client.stores.readStates.getState().readStates.get(id)?.latestId ?? id;
};

/** For sorting, newest message first. */
export const compareLatestMessages = (a: Channel, b: Channel) => {
  return compareSnowflakes(getLatestMessageId(b), getLatestMessageId(a));
};
