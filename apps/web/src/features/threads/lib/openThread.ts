import type { Channel } from '@discord-react/core';
import { navigate } from 'wouter/use-browser-location';
import { client } from '@/shared/lib/client';
import { getChannelPath, getThreadPath } from '@/shared/lib/routes';
import { getThreadPanel, hideThreadPanel, showThreadPanel } from './threadPanels';

interface OpenThreadOptions {
  messageId?: string;

  /** In place of its channel, and not next to it. */
  isFullView?: boolean;
}

/** Threads open next to their channel, unless the user turned that off. */
export const openThread = (thread: Channel, { messageId, isFullView = false }: OpenThreadOptions = {}) => {
  const { id, guild_id: guildId = '', parent_id: parentId } = thread;

  if (!parentId || isFullView || !client.settings.get('useThreadSidebar')) {
    hideThreadPanel(parentId ?? '');
    navigate(getChannelPath(guildId, id, messageId));

    return;
  }

  showThreadPanel(parentId, { type: 'thread', threadId: id });
  navigate(getThreadPath(guildId, parentId, id, messageId));
};

export const closeThread = ({ guild_id: guildId, parent_id: parentId = '' }: Channel) => {
  hideThreadPanel(parentId ?? '');
  navigate(getChannelPath(guildId, parentId));
};

/** For a thread that was just made, unless the user went somewhere else in the meantime. */
export const openCreatedThread = (channelId: string, threadId: string) => {
  const thread = client.stores.channels.getState().channels[threadId];

  if (thread && getThreadPanel(channelId)?.type === 'new') {
    openThread(thread);
  }
};
