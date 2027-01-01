import { ChannelType, isFriend } from '@discord-react/core';
import type { MouseEvent } from 'react';
import { messageModals } from '@/features/message-modals';
import { client } from '@/shared/lib/client';
import { getOpenChannelId } from '@/shared/lib/routes';

/** In a DM with someone who isn't a friend, every link gets a warning. */
const isDirectMessageFromStranger = () => {
  const channel = client.stores.channels.getState().channels[getOpenChannelId() ?? ''];
  const [userId = ''] = channel?.recipient_ids ?? [];

  return channel?.type === ChannelType.DM && !isFriend(client.stores.relationships.getState(), userId);
};

/** Asks before it opens, unless the link already says where it goes. */
export const openMarkdownLink = (event: MouseEvent, href: string, title: string) => {
  if (href === title && !isDirectMessageFromStranger()) {
    return;
  }

  event.preventDefault();
  void messageModals.leaveDiscord.open({ url: href });
};
