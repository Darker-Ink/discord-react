import type { ActionContext } from '@core/actions/context';
import { Routes } from '@core/constants';
import type { RawChannel } from '@core/gateway/normalize';
import type { ForumTag } from '@core/types';

type NewTag = Pick<ForumTag, 'name'> & Partial<Omit<ForumTag, 'id' | 'name'>>;

/** The tags of a forum. What's on a post changes with `threads.edit`. */
export const createTagActions = ({ rest, dispatcher }: ActionContext) => {
  const apply = (forum: RawChannel) => dispatcher.dispatch('CHANNEL_UPDATE', forum);

  return {
    create: async (forumId: string, tag: NewTag) => {
      apply(await rest.post<RawChannel>(Routes.channels.tags(forumId), { body: tag }));
    },

    update: async (forumId: string, { id, ...tag }: ForumTag) => {
      apply(await rest.put<RawChannel>(Routes.channels.tag(forumId, id), { body: tag }));
    },

    delete: async (forumId: string, tagId: string) => {
      apply(await rest.delete<RawChannel>(Routes.channels.tag(forumId, tagId)));
    },
  };
};
