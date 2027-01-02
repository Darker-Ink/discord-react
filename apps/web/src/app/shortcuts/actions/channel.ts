import { isThread } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { canCreateThreads, openNewThread } from '@/features/threads';
import { client } from '@/shared/lib/client';
import { getChannelLink, getOpenChannelId } from '@/shared/lib/routes';

const getOpenChannel = () => client.stores.channels.getState().channels[getOpenChannelId() ?? ''];

/** In a thread it's for the channel that it's in. */
export const createThread = () => {
  const open = getOpenChannel();
  const channel = open && isThread(open) ? client.stores.channels.getState().channels[open.parent_id ?? ''] : open;

  if (!channel || !canCreateThreads(channel)) {
    return false;
  }

  openNewThread(channel.id);
};

export const copyChannelLink = async () => {
  const channel = getOpenChannel();

  if (channel) {
    await navigator.clipboard.writeText(getChannelLink(channel.guild_id, channel.id));
    showToast({ text: intl.string(t.LINK_COPIED), variant: 'success' });
  }
};
