import { isForum, type Channel } from '@discord/core';
import { useChannel } from './useEntities';

/** Whether it's a post in a forum, as their texts say "post" and not "thread". */
export const useIsPost = (channel: Channel | undefined) => {
  const parent = useChannel(channel?.parent_id);

  return parent !== undefined && isForum(parent);
};
