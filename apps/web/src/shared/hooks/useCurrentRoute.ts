import { useRoute } from 'wouter';
import { CHANNEL_ROUTE, DIRECT_MESSAGES } from '@/shared/lib/routes';

export interface CurrentRoute {
  /** Null in direct messages. */
  guildId: string | null;

  channelId: string | null;

  /** The message to jump to. */
  messageId: string | null;
}

/** What the address says is open. It can be a channel that doesn't exist. */
export const useCurrentRoute = (): CurrentRoute => {
  const [, params] = useRoute<{ guildId: string; channelId?: string; messageId?: string }>(CHANNEL_ROUTE);

  return {
    guildId: !params || params.guildId === DIRECT_MESSAGES ? null : params.guildId,
    channelId: params?.channelId ?? null,
    messageId: params?.messageId ?? null,
  };
};
