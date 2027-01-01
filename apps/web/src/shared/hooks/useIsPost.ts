import { isForum, type Channel } from '@discord-react/core';
import { useChannel } from './useEntities';

/** Whether it's a post in a forum, as their texts say "post" and not "thread". */
export const useIsPost = ({ parent_id: parentId }: Channel) => {
  const parent = useChannel(parentId);

  return parent !== undefined && isForum(parent);
};
