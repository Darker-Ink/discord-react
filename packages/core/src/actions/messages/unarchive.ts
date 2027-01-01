import type { ActionContext } from '@core/actions/context';
import { Permissions, Routes } from '@core/constants';
import { isActiveThread, isThread } from '@core/lib';

/** Sending a message opens an archived thread, but everything else in it has to do that first. */
export const createUnarchiver = ({ rest, stores, permissions }: ActionContext) => {
  return async (channelId: string) => {
    const channel = stores.channels.getState().channels[channelId];

    if (!channel || !isThread(channel) || isActiveThread(channel)) {
      return;
    }

    if (!channel.thread_metadata?.locked || permissions.canInChannel(channelId, Permissions.ManageThreads)) {
      await rest.patch(Routes.channels.root(channelId), { body: { archived: false }, waitsForRateLimits: true });
    }
  };
};
