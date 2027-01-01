import { navigate } from 'wouter/use-browser-location';
import { messageModals } from '@/features/message-modals';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import { loadChannel } from '@/shared/lib/loadChannel';
import { DIRECT_MESSAGES, getChannelPath, getThreadPath } from '@/shared/lib/routes';
import { canOpenPage, isGuildPage } from './guildPages';
import type { ChannelTarget } from './readChannelPath';

/** Null when the user can't go there. */
const findPath = async ({ guildId, channelId, threadId, messageId }: ChannelTarget) => {
  if (guildId && guildId !== DIRECT_MESSAGES && !getGuild(guildId)) {
    return null;
  }

  if (!channelId) {
    return getChannelPath(guildId);
  }

  if (isGuildPage(channelId)) {
    return canOpenPage(guildId, channelId) ? getChannelPath(guildId, channelId) : null;
  }

  const channel = await loadChannel(channelId);

  if (!channel || !client.permissions.canView(channel)) {
    return null;
  }

  const message = messageId ?? undefined;

  if (channel.guild_id && threadId && (await loadChannel(threadId))) {
    return getThreadPath(channel.guild_id, channel.id, threadId, message);
  }

  return getChannelPath(channel.guild_id, channel.id, message);
};

/** Goes to a server, channel or message from a link, or tells the user that they can't. */
export const goToChannel = async (target: ChannelTarget) => {
  const path = await findPath(target);

  if (path) {
    // The time makes the same link jump again.
    navigate(path, { state: { jumpedAt: Date.now() } });
  } else {
    void messageModals.noAccessToLink.open();
  }
};
