import { useRoute } from 'wouter';
import { CHANNEL_ROUTE, DIRECT_MESSAGES, THREAD_ROUTE } from '@/shared/lib/routes';

export interface CurrentRoute {
  /** Null in direct messages. */
  guildId: string | null;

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

  return {
    guildId: !params || params.guildId === DIRECT_MESSAGES ? null : (params.guildId ?? null),
    channelId: params?.channelId ?? null,
    threadId: params?.threadId ?? null,
    messageId: params?.messageId ?? null,
  };
};
