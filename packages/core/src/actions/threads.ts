import type { ActionContext } from './context';
import { createMute } from './createMute';

export const createThreadActions = ({ rest, dispatcher, stores }: ActionContext) => {
  dispatcher.subscribe('THREAD_MEMBERS_UPDATE', ({ id, removed_member_ids: removedIds = [] }) => {
    if (removedIds.includes(stores.currentUser.getState().user?.id ?? '')) {
      dispatcher.dispatch('THREAD_LEAVE', { channelId: id });
    }
  });

  return {
    setMuted: (channelId: string, muted: boolean, duration: number | null = null) => {
      return rest.patch(`/channels/${channelId}/thread-members/@me/settings`, { body: createMute(muted, duration) });
    },

    leave: (channelId: string) => rest.delete(`/channels/${channelId}/thread-members/@me`),
  };
};
