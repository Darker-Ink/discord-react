import { useRoute } from 'wouter';
import { useChannel } from '@/shared/hooks/useEntities';
import { CHANNEL_ROUTE, DIRECT_MESSAGES, FAVORITES, THREAD_ROUTE } from '@/shared/lib/routes';

export interface CurrentRoute {
  /** Null in direct messages. On the Favorites page it's the server of the open channel. */
  guildId: string | null;

  /** The channel is open on the Favorites page. */
  isFavorites: boolean;

  channelId: string | null;

  /** The thread next to the channel. */
  threadId: string | null;

  /** The message to jump to, in the thread if there is one. */
  messageId: string | null;
}

type RouteParams = Partial<Record<'guildId' | 'channelId' | 'threadId' | 'messageId', string>>;

/** What the address says is open. It can be a channel that doesn't exist. */
export const useCurrentRoute = (): CurrentRoute => {
  const [, channelParams] = useRoute<RouteParams>(CHANNEL_ROUTE);
  const [, threadParams] = useRoute<RouteParams>(THREAD_ROUTE);
  const params = threadParams ?? channelParams;

  const isFavorites = params?.guildId === FAVORITES;
  const channel = useChannel(isFavorites ? params.channelId : null);

  const ownGuildId = params?.guildId === DIRECT_MESSAGES ? null : (params?.guildId ?? null);

  return {
    guildId: isFavorites ? (channel?.guild_id ?? null) : ownGuildId,
    isFavorites,
    channelId: params?.channelId ?? null,
    threadId: params?.threadId ?? null,
    messageId: params?.messageId ?? null,
  };
};
